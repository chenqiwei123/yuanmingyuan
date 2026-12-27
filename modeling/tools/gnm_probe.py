from __future__ import annotations

import json
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[2]
GNM_REPO = ROOT / "modeling" / "external" / "gnm"
sys.path.insert(0, str(GNM_REPO))

from gnm.shape import gnm_numpy  # noqa: E402

OUT_DIR = ROOT / "modeling" / "external" / "gnm-export"
OUT_DIR.mkdir(parents=True, exist_ok=True)

model_path = ROOT / "modeling" / "external" / "gnm-models" / "v4_0" / "gnm_body.npz"
print(f"loading GNM Body V4 from {model_path}...", flush=True)
gnm = gnm_numpy.GNM.from_custom_file(str(model_path))
print("loaded", type(gnm), flush=True)

info: dict[str, object] = {"attrs": {}}
for name in sorted(dir(gnm)):
    if name.startswith("_"):
        continue
    try:
        value = getattr(gnm, name)
    except Exception as exc:  # noqa: BLE001
        info["attrs"][name] = {"error": repr(exc)}
        continue
    if callable(value):
        info["attrs"][name] = {"type": "callable"}
        continue
    if isinstance(value, np.ndarray):
        info["attrs"][name] = {
            "type": "ndarray",
            "shape": list(value.shape),
            "dtype": str(value.dtype),
        }
    elif isinstance(value, (list, tuple)):
        sample = list(value[:8])
        info["attrs"][name] = {
            "type": type(value).__name__,
            "len": len(value),
            "sample": [str(x) for x in sample],
        }
    elif isinstance(value, (int, float, str, bool)) or value is None:
        info["attrs"][name] = {"type": type(value).__name__, "value": value}
    else:
        info["attrs"][name] = {"type": type(value).__name__}

rig = getattr(gnm, "deformation_rig", None)
if rig is not None:
    info["deformation_rig"] = {
        "type": type(rig).__name__,
        "joint_names": list(rig.joint_names),
        "control_joint_indices": rig.control_joint_indices.tolist(),
        "twist_driver_indices": rig.twist_driver_indices.tolist(),
        "twist_fractions": rig.twist_fractions.tolist(),
        "weights_shape": list(np.asarray(rig.skinning_weights).shape),
        "weights_sum_minmax": [
            float(np.asarray(rig.skinning_weights).sum(axis=0).min()),
            float(np.asarray(rig.skinning_weights).sum(axis=0).max()),
        ],
    }

(OUT_DIR / "probe.json").write_text(
    json.dumps(info, ensure_ascii=False, indent=2), encoding="utf-8"
)
print(json.dumps({k: info[k] for k in ("attrs", "deformation_rig") if k in info}, ensure_ascii=False)[:12000])
print("wrote", OUT_DIR / "probe.json", flush=True)
