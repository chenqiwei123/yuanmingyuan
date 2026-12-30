"""Build a static, editable three-garden model. Run after snapshot.cjs."""
import bpy, numpy as np, base64, json, math
from pathlib import Path
from mathutils import Vector, Matrix
root=Path(__file__).resolve().parent.parent
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
scene=bpy.context.scene
data=json.loads((root/'qa/working/mesh.json').read_text(encoding='utf8'))
def read(t,format='<f4'):return np.frombuffer(base64.b64decode(t),dtype=format)
groups={}
def group(key):
 if key not in groups:
  c=bpy.data.collections.new(key);scene.collection.children.link(c);groups[key]=c
  if key.startswith('04'):c.hide_viewport=True;c.hide_render=True
 return groups[key]
textures={}
for i,(uid,url) in enumerate(data['textures'].items()):
 ext='jpg' if url.startswith('/9j/') else 'png'
 path=root/'qa'/'working'/f'colour{i}.{ext}';path.write_bytes(base64.b64decode(url))
 im=bpy.data.images.load(str(path));im.pack();im.filepath=f'//embedded/atlas{i}.{ext}';textures[uid]=im
mats={}
for key,info in data['mats'].items():
 m=bpy.data.materials.new('湖水' if info['water'] else '树冠' if info['alpha'] else '园景 '+key)
 m.use_nodes=True
 graph=m.node_tree
 p=next(n for n in graph.nodes if n.type=='BSDF_PRINCIPLED')
 p.inputs['Roughness'].default_value=.14 if info['water'] else info.get('roughness',.68)
 p.inputs['Metallic'].default_value=info.get('metal',0)
 if info.get('jet'):
  m.name='水法 · 正午'
  p.inputs['Roughness'].default_value=.19
  p.inputs['Transmission Weight'].default_value=.38
  p.inputs['IOR'].default_value=1.333
 vc=graph.nodes.new('ShaderNodeVertexColor');vc.layer_name='Pigment';vc.location=(-650,150)
 c=vc.outputs['Color']
 if 'tex' in info:
  t=graph.nodes.new('ShaderNodeTexImage');t.image=textures[info['tex']];t.location=(-650,-130)
  mult=graph.nodes.new('ShaderNodeMixRGB');mult.blend_type='MULTIPLY';mult.inputs[0].default_value=1;mult.location=(-240,100)
  graph.links.new(c,mult.inputs[1]);graph.links.new(t.outputs['Color'],mult.inputs[2]);c=mult.outputs[0]
  if info['alpha']:graph.links.new(t.outputs['Alpha'],p.inputs['Alpha'])
 if 'normal' in info:
  t=graph.nodes.new('ShaderNodeTexImage');t.image=textures[info['normal']];t.image.colorspace_settings.name='Non-Color';t.location=(-650,-435)
  n=graph.nodes.new('ShaderNodeNormalMap');n.location=(-250,-330);n.inputs['Strength'].default_value=info['strength']
  graph.links.new(t.outputs[0],n.inputs['Color']);graph.links.new(n.outputs['Normal'],p.inputs['Normal'])
 if max(info['gain'])>1:
  boost=graph.nodes.new('ShaderNodeVectorMath');boost.operation='MULTIPLY';boost.inputs[1].default_value=info['gain']
  graph.links.new(c,boost.inputs[0]);c=boost.outputs[0]
 graph.links.new(c,p.inputs['Base Color']);mats[key]=m
 if info['water']:
  t=graph.nodes.new('ShaderNodeTexCoord')
  q=graph.nodes.new('ShaderNodeTexNoise');q.inputs['Scale'].default_value=1.72;q.inputs['Detail'].default_value=3.0
  bump=graph.nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.22;bump.inputs['Distance'].default_value=.049
  graph.links.new(t.outputs['Object'],q.inputs['Vector'])
  graph.links.new(q.outputs[0],bump.inputs['Height']);graph.links.new(bump.outputs[0],p.inputs['Normal'])
  p.inputs['Metallic'].default_value=.33
library={}
for key,g in data['geos'].items():
 library[key]=(read(g['positions']).reshape((-1,3)),read(g['faces'],'<i4'),read(g['colors']).reshape((-1,3)),read(g['uv']).reshape((-1,2)))
sites=data['places']+[dict(x=x,z=z,name=name) for x,z,name in [(-91,-8,'谐奇趣'),(-91,-55,'黄花阵'),(3,-15,'海晏堂'),(87,-48,'远瀛观'),(87,-14,'大水法'),(87,20,'观水法'),(-38,97,'海岳开襟')]]
def title(x,z):
 area='长春园' if x>-158 and z<296 else '绮春园' if z>=296 and x>-400 else '圆明园'
 place=min(sites,key=lambda p:(p['x']-x)**2+(p['z']-z)**2)
 return area+' · '+(place['name'] if math.hypot(place['x']-x,place['z']-z)<45 else '环境')
# Store repeated flower and stone meshes once. Each instance stays separately movable.
linked={}
def prototype(name,key,mid,info,v,faces,clr,uv,tint):
 cache_key=(key,mid,tuple(tint))
 if cache_key not in linked:
  mesh=bpy.data.meshes.new(name)
  mesh.from_pydata(v.tolist(),[],faces.reshape((-1,3)).tolist());mesh.update()
  mesh.polygons.foreach_set('use_smooth',np.ones(len(faces)//3,dtype='?'))
  if len(uv) and info.get('tex'):
   tex=mesh.uv_layers.new()
   tex.data.foreach_set('uv',(uv[faces]*np.array(info['repeat'],dtype=np.float32)).ravel())
  color=np.ones((len(v),4),dtype=np.float32)
  color[:,:3]=clr*tint if len(clr) else tint
  pigment=mesh.color_attributes.new('Pigment','BYTE_COLOR','POINT')
  pigment.data.foreach_set('color',color.ravel())
  mesh.materials.append(mats[mid])
  linked[cache_key]=mesh
 return linked[cache_key]
rotate=Matrix.Rotation(math.pi/2,4,'X')
tris=0
for batch in data['batches']:
 key=str(batch['g']);mid=str(batch['m']);info=data['mats'][mid]
 v,faces,clr,uv=library[key]
 ms=read(batch['matrices']).reshape((-1,4,4));cs=read(batch['colors']).reshape((-1,3))
 grouped={}
 for k,m in enumerate(ms):
  name=title(m[3,0],m[3,2]) if len(ms)>1 or batch['label'][:2] in ['01','02','03','04'] else batch['label'][3:]
  if info['alpha']:name+=' · 叶'
  if data['geos'][key].get('tag'):name+=' · '+data['geos'][key]['tag']
  if data['geos'][key].get('tag'):
   mesh=prototype(name,key,mid,info,v,faces,clr,uv,cs[k])
   obj=bpy.data.objects.new(name,mesh)
   group(batch['label']).objects.link(obj)
   obj.matrix_world=rotate @ Matrix(m.T.tolist())
   tris+=len(faces)//3
   continue
  grouped.setdefault(name,[]).append(k)
 for name,inds in grouped.items():
  A=ms[inds];cnt=len(inds)
  verts=(v@A[:,:3,:3]+A[:,None,3,:3]).reshape((-1,3))[:,[0,2,1]]
  verts[:,1]*=-1
  center=verts.mean(axis=0);verts-=center
  f=(np.arange(cnt,dtype=np.int32)[:,None]*len(v)+faces[None,:]).reshape(-1)
  mesh=bpy.data.meshes.new(name)
  mesh.vertices.add(len(verts));mesh.vertices.foreach_set('co',np.ascontiguousarray(verts).ravel())
  mesh.loops.add(len(f));mesh.loops.foreach_set('vertex_index',f)
  count=len(f)//3;tris+=count
  mesh.polygons.add(count);mesh.polygons.foreach_set('loop_start',np.arange(0,len(f),3,dtype='i4'))
  mesh.update(calc_edges=True)
  mesh.polygons.foreach_set('use_smooth',np.ones(count,dtype='?'))
  if len(uv) and info.get('tex'):
   tex=mesh.uv_layers.new()
   tex.data.foreach_set('uv',(uv[f%len(v)]*np.array(info['repeat'],dtype=np.float32)).ravel())
  color=np.ones((cnt,len(v),4),dtype=np.float32);color[:,:,:3]=cs[inds,None,:]
  if len(clr):color[:,:,:3]*=clr
  pigment=mesh.color_attributes.new('Pigment','BYTE_COLOR','POINT');pigment.data.foreach_set('color',color.ravel())
  obj=bpy.data.objects.new(name,mesh);obj.location=center
  group(batch['label']).objects.link(obj)
  mesh.materials.append(mats[mid])
  if info['alpha']:obj.display_type='BOUNDS'
def camera(name,xyz,target,lens):
 cam=bpy.data.cameras.new(name);cam.lens=lens;cam.clip_end=3000
 ob=bpy.data.objects.new(name,cam);group('00 镜头与灯光').objects.link(ob)
 ob.location=xyz;ob.rotation_euler=(Vector(target)-Vector(xyz)).to_track_quat('-Z','Y').to_euler()
 return ob
camera('全园俯视',(-329,-284,1350),(-329,-284,0),31)
camera('谐奇趣正面',(-91,-27,5.7),(-91,12,7.6),21)
camera('九孔石桥',(-448,-365,3.71),(-453,-332,2.52),18)
camera('澹泊宁静田字房',(-722,-138,46),(-731,-101,1),22)
camera('九洲清晏中轴',(-554,-383,33),(-571,-345,2),21)
camera('十二生肖',(-18.82,11.97,2.45),(-17.04,7.74,2.24),38)
camera('大水法', (87,-15,4.8),(87,17,5),27)
camera('方壶胜境',(-236,-42,5),(-255,0,5),36)
camera('海晏堂弧梯',(-12,.63,4.2),(-6.3,6.34,2.89),23)
camera('花石',(-21.5,-1.21,1.52),(-15.91,-3.63,1.18),34)
camera('海晏堂正面',(-35,13,4),(2,15,5),22)
camera('人物特写',(-91.21,-5.59,1.18),(-91,-6.3,1.135),34)
camera('观水法', (87,.9,2.69),(87,-18.7,3),18)
scene.camera=camera('海岳开襟',(6,-50,8),(-38,-97,8.5),28)
light=bpy.data.lights.new('晴昼','SUN');light.energy=3.1;light.angle=.075;light.color=(1,.89,.69)
ob=bpy.data.objects.new('日光',light);group('00 镜头与灯光').objects.link(ob);ob.rotation_euler=(-.81,-.72,.05)
scene.world=bpy.data.worlds.new('日光天穹')
scene.world.use_nodes=True
tree=scene.world.node_tree
bg=next(n for n in tree.nodes if n.type=='BACKGROUND')
bg.inputs['Strength'].default_value=.63
env=tree.nodes.new('ShaderNodeTexEnvironment')
env.image=bpy.data.images.load(str(root/'assets/surfaces/kloppenheim_06_puresky_2k.hdr'))
env.image.pack()
env.location=(-430,250)
tree.links.new(env.outputs['Color'],bg.inputs['Color'])
scene.view_settings.exposure=.44
scene.view_settings.look='AgX - Medium High Contrast'
scene.render.resolution_x=1600;scene.render.resolution_y=900
scene.render.engine='CYCLES';scene.cycles.samples=16
for area in bpy.context.screen.areas:
 if area.type=='VIEW_3D':
  space=area.spaces.active
  space.shading.color_type='VERTEX';space.overlay.show_overlays=False
  space.clip_end=3000;space.region_3d.view_perspective='CAMERA'
print('triangles',tris,'objects',len(scene.objects))
bpy.ops.wm.save_as_mainfile(filepath=str(root/'modeling'/'圆明三园·双桨与铜首.blend'),compress=True)
