from __future__ import annotations

import json
import struct
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[2]
GNM_REPO = ROOT / "modeling" / "external" / "gnm"
MODEL_PATH = ROOT / "modeling" / "external" / "gnm-models" / "v4_0" / "gnm_body.npz"
OUT_GLB = ROOT / "assets" / "avatar" / "gnm-body-preview.glb"
OUT_JSON = ROOT / "modeling" / "external" / "gnm-export" / "gnm-body-preview.gltf.json"
sys.path.insert(0, str(GNM_REPO))

from gnm.shape import gnm_numpy  # noqa: E402

# glTF constants
FLOAT = 5126
UNSIGNED_SHORT = 5123
UNSIGNED_INT = 5125
ARRAY_BUFFER = 34962
ELEMENT_ARRAY_BUFFER = 34963


def pad4(data: bytes, fill: bytes = b"\x00") -> bytes:
    remainder = len(data) % 4
    return data + fill * ((4 - remainder) % 4)


def matrix_translation(x: float, y: float, z: float) -> np.ndarray:
    m = np.eye(4, dtype=np.float32)
    m[:3, 3] = (x, y, z)
    return m


def inverse_translation_matrix(p: np.ndarray) -> np.ndarray:
    return matrix_translation(-float(p[0]), -float(p[1]), -float(p[2]))


def srgb_to_linear(c: tuple[float, float, float]) -> tuple[float, float, float]:
    out = []
    for v in c:
        v /= 255.0
        out.append(v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4)
    return tuple(out)


def component_colors(gnm, vertex_count: int) -> np.ndarray:
    """Small vertex-color palette so the textureless preview reads in Three.js."""
    colors = np.tile(np.array(srgb_to_linear((224, 178, 145)), dtype=np.float32), (vertex_count, 1))

    def mask(name: str) -> np.ndarray:
        try:
            return np.asarray(gnm.vertex_group_mask(name), dtype=bool)
        except Exception:  # noqa: BLE001
            idx = gnm.vertex_group_names.index(name)
            return np.asarray(gnm.vertex_groups[idx] > 0.5, dtype=bool)

    # Priority: inner mouth/teeth/eyes over generic skin.
    for group, rgb in (
        ("tongue", (190, 82, 92)),
        ("upper_teeth_and_gums", (238, 226, 210)),
        ("lower_teeth_and_gums", (238, 226, 210)),
        ("left_eye", (245, 244, 238)),
        ("right_eye", (245, 244, 238)),
    ):
        if group in gnm.vertex_group_names:
            m = mask(group)
            colors[m] = srgb_to_linear(rgb)

    # Darken iris/pupil region if named groups exist.
    for group in ("left_iris", "right_iris", "left_pupil", "right_pupil"):
        if group in gnm.vertex_group_names:
            colors[mask(group)] = srgb_to_linear((54, 43, 38))
    return colors.astype(np.float32)


def main() -> None:
    print(f"loading {MODEL_PATH}", flush=True)
    gnm = gnm_numpy.GNM.from_custom_file(str(MODEL_PATH))

    identity = np.zeros(gnm.identity_dim, dtype=np.float32)
    expression = np.zeros(gnm.expression_dim, dtype=np.float32)
    rotations = np.zeros((gnm.num_joints, 3), dtype=np.float32)
    translation = np.zeros(3, dtype=np.float32)

    vertices = np.asarray(
        gnm.vertex_positions_bind_pose(identity=identity, expression=expression),
        dtype=np.float32,
    )
    normals = np.asarray(gnm.compute_vertex_normals(vertices), dtype=np.float32)
    triangles = np.asarray(gnm.triangles, dtype=np.uint32)
    tri_uvs = np.asarray(gnm.triangle_uvs_udim, dtype=np.float32)
    joints_pos = np.asarray(gnm.joint_positions_bind_pose(identity), dtype=np.float32)
    parents = np.asarray(gnm.joint_parent_indices, dtype=np.int32)
    weights_all = np.asarray(gnm.skinning_weights, dtype=np.float32)
    base_colors = component_colors(gnm, vertices.shape[0])

    # GNM stores per-face UVs; split UV seams into glTF vertices.
    corner_count = triangles.size
    flat_vertex_ids = triangles.reshape(-1)
    flat_uvs = tri_uvs.reshape(-1, 2)
    split_keys = np.column_stack([flat_vertex_ids.astype(np.int64), flat_uvs])
    _, unique_indices, inverse = np.unique(
        split_keys, axis=0, return_index=True, return_inverse=True
    )
    source_ids = flat_vertex_ids[unique_indices].astype(np.int32)

    positions = vertices[source_ids]
    split_normals = normals[source_ids]
    uvs = flat_uvs[unique_indices]
    colors = base_colors[source_ids]
    indices = inverse.astype(np.uint32).reshape(-1, 3)

    # Top-4 LBS influences per original vertex, normalized.
    top_idx = np.argpartition(weights_all, kth=max(0, weights_all.shape[0] - 4), axis=0)[-4:]
    top_w = np.take_along_axis(weights_all, top_idx, axis=0)
    top_w = np.clip(top_w, 0.0, None)
    top_w /= np.maximum(top_w.sum(axis=0, keepdims=True), 1e-8)
    joint_per_vertex = top_idx.T[source_ids].astype(np.uint16)
    weight_per_vertex = top_w.T[source_ids].astype(np.float32)

    # Pack binary buffer.
    buffer_chunks: list[bytes] = []
    buffer_views: list[dict] = []
    accessors: list[dict] = []

    def add_view(array: np.ndarray, target: int | None = None) -> int:
        data = pad4(array.tobytes(order="C"))
        offset = sum(len(c) for c in buffer_chunks)
        view = {"buffer": 0, "byteOffset": offset, "byteLength": len(data)}
        if target is not None:
            view["target"] = target
        buffer_views.append(view)
        buffer_chunks.append(data)
        return len(buffer_views) - 1

    def add_accessor(
        array: np.ndarray,
        component_type: int,
        accessor_type: str,
        *,
        normalized: bool = False,
        target: int | None = None,
        min_max: bool = False,
    ) -> int:
        view = add_view(array, target)
        item_count = array.shape[0]
        acc = {
            "bufferView": view,
            "byteOffset": 0,
            "componentType": component_type,
            "count": int(item_count),
            "type": accessor_type,
        }
        if normalized:
            acc["normalized"] = True
        if min_max:
            flat = array.reshape(-1, array.shape[-1]) if array.ndim > 1 else array.reshape(-1, 1)
            acc["min"] = [float(x) for x in flat.min(axis=0)]
            acc["max"] = [float(x) for x in flat.max(axis=0)]
        accessors.append(acc)
        return len(accessors) - 1

    pos_acc = add_accessor(positions, FLOAT, "VEC3", target=ARRAY_BUFFER, min_max=True)
    normal_acc = add_accessor(split_normals, FLOAT, "VEC3", target=ARRAY_BUFFER)
    uv_acc = add_accessor(uvs, FLOAT, "VEC2", target=ARRAY_BUFFER)
    color_acc = add_accessor(colors, FLOAT, "VEC3", target=ARRAY_BUFFER)
    joint_acc = add_accessor(joint_per_vertex, UNSIGNED_SHORT, "VEC4", target=ARRAY_BUFFER)
    weight_acc = add_accessor(weight_per_vertex, FLOAT, "VEC4", target=ARRAY_BUFFER)
    index_acc = add_accessor(indices.reshape(-1), UNSIGNED_INT, "SCALAR", target=ELEMENT_ARRAY_BUFFER)

    inverse_matrices = np.stack(
        [inverse_translation_matrix(p) for p in joints_pos], axis=0
    ).astype(np.float32)
    # glTF MAT4 accessors are column-major; NumPy serialization is C/row-major.
    ibm_view = add_view(inverse_matrices.transpose(0, 2, 1).reshape(-1), None)
    ibm_acc = len(accessors)
    accessors.append({
        "bufferView": ibm_view,
        "byteOffset": 0,
        "componentType": FLOAT,
        "count": int(joints_pos.shape[0]),
        "type": "MAT4",
    })

    joint_names = [str(x) for x in gnm.joint_names]
    children = {i: [] for i in range(len(joint_names))}
    for j in range(1, len(joint_names)):
        children[int(parents[j])].append(j)

    nodes: list[dict] = []
    for j, name in enumerate(joint_names):
        if j == 0:
            t = joints_pos[0]
        else:
            t = joints_pos[j] - joints_pos[int(parents[j])]
        node = {"name": name, "translation": [float(t[0]), float(t[1]), float(t[2])]}
        if children[j]:
            node["children"] = children[j]
        nodes.append(node)

    mesh_node_index = len(nodes)
    nodes.append({
        "name": "GNM_Body_Preview_Mesh",
        "mesh": 0,
        "skin": 0,
    })

    gltf = {
        "asset": {"version": "2.0", "generator": "yuanmingyuan GNM exporter"},
        "scene": 0,
        "scenes": [{"nodes": [0, mesh_node_index]}],
        "nodes": nodes,
        "meshes": [{
            "name": "GNM_Body_Preview",
            "primitives": [{
                "attributes": {
                    "POSITION": pos_acc,
                    "NORMAL": normal_acc,
                    "TEXCOORD_0": uv_acc,
                    "COLOR_0": color_acc,
                    "JOINTS_0": joint_acc,
                    "WEIGHTS_0": weight_acc,
                },
                "indices": index_acc,
                "material": 0,
                "mode": 4,
            }],
        }],
        "materials": [{
            "name": "GNM_vertex_skin_preview",
            "pbrMetallicRoughness": {
                "baseColorFactor": [1.0, 1.0, 1.0, 1.0],
                "metallicFactor": 0.0,
                "roughnessFactor": 0.78,
            },
            "doubleSided": True,
        }],
        "skins": [{
            "name": "GNM_64_control_joints",
            "inverseBindMatrices": ibm_acc,
            "skeleton": 0,
            "joints": list(range(len(joint_names))),
        }],
        "accessors": accessors,
        "bufferViews": buffer_views,
        "buffers": [{"byteLength": 0}],
    }

    binary = b"".join(buffer_chunks)
    binary = pad4(binary)
    gltf["buffers"][0]["byteLength"] = len(binary)

    json_bytes = pad4(json.dumps(gltf, separators=(",", ":"), ensure_ascii=False).encode("utf-8"), b" ")
    total_length = 12 + 8 + len(json_bytes) + 8 + len(binary)
    glb = (
        struct.pack("<III", 0x46546C67, 2, total_length)
        + struct.pack("<II", len(json_bytes), 0x4E4F534A)
        + json_bytes
        + struct.pack("<II", len(binary), 0x004E4942)
        + binary
    )

    OUT_GLB.parent.mkdir(parents=True, exist_ok=True)
    OUT_GLB.write_bytes(glb)
    OUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    OUT_JSON.write_text(json.dumps(gltf, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"vertices split: {len(positions)} (source {vertices.shape[0]})")
    print(f"triangles: {len(indices)}, joints: {len(joint_names)}")
    print(f"wrote {OUT_GLB} ({len(glb)/1024/1024:.2f} MB)")


if __name__ == "__main__":
    main()
