"""Blender 5.3. Construct & export the costumed visitor, in metres.
The face input is a head-only cut of the CC0 MakeHuman system mesh and targets.
All garment, shoes, hair and jewellery geometry is built here in Y-up coordinates.
"""
import bpy, math, json, struct, base64, random
from math import sin,cos,pi,exp,sqrt
from mathutils import Vector
from pathlib import Path
import sys
boy='--boy' in sys.argv

root=Path(__file__).resolve().parent.parent
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
rng=random.Random(188)
out={}
tau=2*pi
def rgb(c):return tuple((c>>i&255)/255 for i in (16,8,0))
def tint(c,k):return tuple(min(1,v*k) for v in rgb(c))
def clear():
 global vs,fs,cs,uv
 vs=[];fs=[];cs=[];uv=[]
clear()
def export(name,image=None,sub=False,offset=(0,0,0),reduce=None):
 # Fit head and eyes together. Work in rig space, scale the whole figure in the scene.
 if boy and name in ['face','eyes','hair','brows','lashes','pin','faceDistant','hairDistant']:
  global vs
  def shape(x,y,z):
   cheek=exp(-((y-1.493)/.037)**2)
   neck=max(0,min(1,(1.456-y)/.05))
   chin=max(0,min(1,(1.535-y)/.09))
   return x*(1.389+.182*cheek-.34*neck),1.556+(y-1.549)*(1.257-.166*chin-.22*neck),z*(1.224-.136*neck)+.003*chin
  vs=[shape(*p) for p in vs]
 mesh=bpy.data.meshes.new(name)
 mesh.from_pydata([(x,-z,y) for x,y,z in vs],[],fs)
 mesh.update()
 obj=bpy.data.objects.new(name,mesh)
 bpy.context.collection.objects.link(obj);obj.location=(offset[0],-offset[2],offset[1])
 if boy:
  obj.scale=(.71,)*3
  obj.location*=.71
 bpy.context.view_layer.objects.active=obj
 attr=mesh.color_attributes.new('Silk','FLOAT_COLOR','POINT')
 for i,c in enumerate(cs):attr.data[i].color=(*[v**2.2 for v in c],1)
 coords=mesh.uv_layers.new()
 for l,co in zip(coords.data,uv):l.uv=co
 if sub:
  mod=obj.modifiers.new('Surface','SUBSURF');mod.levels=1
  bpy.ops.object.modifier_apply(modifier=mod.name)
 mesh=obj.data
 if reduce:
  mod=obj.modifiers.new('Distant','DECIMATE');mod.ratio=reduce
  bpy.ops.object.modifier_apply(modifier=mod.name)
  mesh=obj.data
  obj.hide_render=True;obj.hide_set(True)
 for f in mesh.polygons:f.use_smooth=True
 m=bpy.data.materials.new(name);m.use_nodes=True
 tree=m.node_tree;shader=next(n for n in tree.nodes if n.type=='BSDF_PRINCIPLED')
 vc=tree.nodes.new('ShaderNodeVertexColor');vc.layer_name='Silk';vc.location=(-600,150);result=vc.outputs[0]
 if image:
  tex=tree.nodes.new('ShaderNodeTexImage');tex.location=(-630,-160)
  tex.image=bpy.data.images.load(str(root/'assets'/'portrait'/image));tex.image.pack()
  mult=tree.nodes.new('ShaderNodeMixRGB');mult.location=(-270,35);mult.blend_type='MULTIPLY';mult.inputs[0].default_value=1
  tree.links.new(result,mult.inputs[1]);tree.links.new(tex.outputs[0],mult.inputs[2]);result=mult.outputs[0]
  if name in ['brows','lashes']:tree.links.new(tex.outputs[1],shader.inputs['Alpha'])
 tree.links.new(result,shader.inputs['Base Color'])
 shader.inputs['Roughness'].default_value={'hair':.34,'eyes':.19,'pin':.29}.get(name,.55)
 if name=='face':shader.inputs['Subsurface Weight'].default_value=.085;shader.inputs['Subsurface Scale'].default_value=.005
 mesh.materials.append(m)
 # Deduplicate positions at UV seams. 22 bytes per vertex, indices in uint16.
 mesh.calc_loop_triangles()
 raw=bytearray();idx=bytearray();lookup={}
 colors=mesh.color_attributes['Silk'].data;coords=mesh.uv_layers.active.data
 for tri in mesh.loop_triangles:
  for l in tri.loops:
   i=mesh.loops[l].vertex_index
   u,v=coords[l].uv;key=(i,round(u*65535),round(v*65535))
   if key not in lookup:
    lookup[key]=len(lookup)
    x,z,y=mesh.vertices[i].co;nx,nz,ny=mesh.vertices[i].normal
    raw.extend(struct.pack('<3f3b3B2H',x,y,-z,*[round(n*127) for n in (nx,ny,-nz)],*[round(max(0,min(1,c))**(1/2.2)*255) for c in colors[i].color[:3]],key[1]%65536,key[2]%65536))
   idx.extend(struct.pack('<H',lookup[key]))
 out[name]=[base64.b64encode(b).decode('ascii') for b in (raw,idx)]
 print(name,len(lookup),len(idx)//6)
 clear()
def patch(n,m,func,c,reverse=False):
 start=len(vs)
 for j in range(m+1):
  for i in range(n+1):
   a,b=i/n,j/m
   v=func(a,b);vs.append(v[:3])
   cs.append(c(a,b) if callable(c) else rgb(c))
   if i and j:
    k=len(vs)-1;face=[k-n-2,k-n-1,k,k-1]
    if reverse:face.reverse()
    fs.append(face)
    for q in face:
     w,t=(q-start)%(n+1)/n,((q-start)//(n+1))/m
     p=func(w,t)
     uv.append(p[3:5] if len(p)>3 else (.003,.998))
def ell(x,y,z,w,h,d,col,n=12,m=8,rot=0):
 def pt(a,b):
  u,v=tau*a,(b-.5)*pi
  X=w*sin(u)*cos(v);Y=h*sin(v)
  return x+X*cos(rot)-Y*sin(rot),y+Y*cos(rot)+X*sin(rot),z-d*cos(u)*cos(v)
 patch(n,m,pt,col,True)
def sweep(fn,r,col,count=15,n=5):
 rows=[];axis=Vector((0,0,1))
 for j in range(count+1):
  t=j/count;p=Vector(fn(t));v=(Vector(fn(min(1,t+.001)))-Vector(fn(max(0,t-.001)))).normalized()
  if abs(v.dot(axis))>.995:axis=Vector((0,1,0))
  x=v.cross(axis).normalized();axis=x.cross(v).normalized()
  rows.append((p,x,axis,r(t) if callable(r) else r))
 def pt(a,b):
  p,x,y,r=rows[round(b*count)]
  return tuple(p+r*(x*cos(a*tau)+y*sin(a*tau)))
 patch(n,count,pt,col,True)
def loft(rows,n,cloth=0,pleats=12):
 def pt(u,b):
  y,w,d,z,col,fl,X=rows[round(b*(len(rows)-1))]
  a=(u-.5)*tau
  fold=fl*(sin(a*pleats+.38*sin(5*a+y*4)+y*3)+.37*sin(a*pleats*2+y*3))
  return X+(w+fold)*sin(a),y+(fl*.26*sin(7*a) if y>0 else 0),z-(d+fold)*cos(a),u,min(.984,max(.022,(y if rows[-1][0]>.3 else y+.7)/1.47)) if cloth else .998
 def clr(u,b):
  y,w,d,z,c,f,x=rows[round(b*(len(rows)-1))]
  return tint(c,1+min(.124,f*12)*sin((u-.5)*tau*pleats+.38*sin(5*(u-.5)*tau+y*4)+y*3))
 patch(n,len(rows)-1,pt,clr,True)
# Art direction: subtly tapered jaw, warm cheeks, raised outer lip corners.
assets=json.loads((root/'modeling/face.json').read_text())
for name,tex in [('face','face.jpg'),('eyes','eyes.jpg'),('brows','eyebrow001.png'),('lashes','eyelashes01.png')]:
 vertices,quads=assets[name]
 for x,y,z in vertices:
  X=abs(x)
  smile=exp(-((X-.195)/.10)**2-((y-5.16)/.12)**2)*max(0,min(1,(z-.93)*4))
  lip=exp(-((y-5.16)/.154)**4-(X/.223)**4)*min(1,max(0,(z-1.13)*8))
  Y=1.549+(y-5.785)*.112+.0049*smile-.036*(y-5.16)*lip
  Z=(.287-z)*.111+.0025*lip-.005*max(0,min(1,(y-4.59)*2))
  if name=='eyes':Z-=.00264
  if y<4.75:
   factor=max(0,(4.75-y)/.39)
   Z=Z*(1-.47*factor)+.002*factor;x*=1-.56*factor
  if name=='brows':Y+=.0053;Z-=.0011
  vs.append((x*.112*(1-.052*exp(-((y-5.13)/.33)**2)),Y,Z))
  mouth=exp(-((y-5.162)/.092)**4-(X/.203)**4)*min(1,max(0,(z-1.18)*9))
  cheek=exp(-((X-.376)/.188)**2-((y-5.51)/.16)**2)*max(0,min(1,(z-.83)*4))
  if boy:mouth*=.44;cheek*=.47
  cs.append((1,.994-mouth*.248-cheek*.116,.997-mouth*.188-cheek*.089) if name=='face' else rgb(0xd5dfde if name=='eyes' else (0x957756 if boy else 0x44312c)))
 for face in quads:
  if name=='eyes' and min(p[1] for p in face)>.86 and max(p[2] for p in face)<.154:continue
  fs.append([v[0] for v in face]);uv.extend([v[1:] for v in face])
 if name=='face':
  saved=(vs,fs,cs,uv)
  export('faceDistant',tex,reduce=.24)
  vs,fs,cs,uv=saved
 export(name,tex,name=='face')
# Hairline swept from both temples to a low, coiled knot.
def lock(t,v,f=0):
 a=(t-.5)*tau
 start=1.886-.74*cos(a)+.047*abs(sin(a))-.105*sin(2*a)**2+.021*exp(-(a/.18)**2)+.016*sin(a*7)+.007*cos(31*a)+.008*sin(a*81)
 edge=max(0,1-v*10)**2
 r=start*(1-v)+.04*v;A=a+(.29*sin(a*2)+.115)*sin(v*pi)
 ridge=.0014*cos(18*a+v*2)+.00059*sin(47*a+v*5)+f
 return (.084+ridge-.008*edge)*sin(r)*sin(A),1.558+(.123+ridge)*cos(r),-.019-(.113+ridge-.019*edge)*sin(r)*cos(A)+v*.041
patch(252 if boy else 208,38 if boy else 31,lock,lambda a,b:tint(0x241b1d,.86+.17*sin(a*tau*18+2*b)+.08*cos(73*a*tau)))
saved=(vs,fs,cs,uv)
vs,fs,cs,uv=[list(arr) for arr in saved]
ell(0,1.662,.055,.065,.06,.058,0x231a19,16,10)
export('hairDistant',reduce=.36)
vs,fs,cs,uv=saved
for j in range(310):
 u=(j+rng.random())/310
 sweep(lambda b:lock(u+.0016*sin(6*b+j),b*.96-.009*(1-b)*abs(sin(j)),.00049),lambda b:.000095+.00027*sin(pi*b),rng.choice([0x1b1518,0x32272a,0x40302b,0x211a1a]),15,3)
# Short temple hairs taper back into the roots.
for j in range(126):
 u=.29+.42*rng.random()
 sweep(lambda b:lock(u+.014*sin(3*b+j)*b,(1-b)*.147-.023*b*abs(sin(j)),.0003+.0018*sin(b*pi)),lambda b:.00026*(1-b)+.00006,0x372622,12,3)
if boy:
 # The SKP supplied the front silhouette only. Model new three-dimensional clothing.
 sys.path.insert(0,str(root/'modeling'))
 from boy import make_boy
 make_boy(ell,loft,sweep,patch,export,tint)
 (root/'src/boy.json').write_text(json.dumps(out,separators=(',',':')))
 bpy.ops.wm.save_as_mainfile(filepath=str(root/'modeling'/'游园人·双桨童子.blend'),compress=True)
else:
 ell(0,1.662,.055,.059,.054,.043,0x1a1417,32,18)
 for j in range(64):
  a=j/64*tau
  def coil(t):
   u=t*tau
   r=.049+.023*cos(a+u*.63)+.002*sin(4*u+a)
   return r*cos(u),1.664+r*sin(u)*.9,.058+.041*sin(a+.63*u)+.012*sin(u*2)
  sweep(coil,.0037 if j%4==0 else .00135,rng.choice([0x1b1517,0x271f1f,0x372927]),28,4)
 for s in [-1,1]:
  for j in range(21):
   sweep(lambda t:(s*(.06+.013*sin(t*2.86)+.00027*j+.005*t*t),1.619-(.094+.034*cos(j)+.012*s)*t,-.05-.012*cos(t*4+j*.052)+.011*t+.004*sin(t*8+j*.38)),lambda t:.00082*(1-t)+.00012,0x302324,19,4)
 export('hair')
 gold=0xe5b465;pearl=0xfff2dc
 sweep(lambda t:(.239*(t-.5),1.661+.038*t,.054),.0027,gold,4,8)
 for s in [-1,1]:
  for j in range(5):ell(s*.077,1.505-.008*j,-.024,.0026,.0048,.0026,gold,7,6)
  ell(s*.077,1.464,-.024,.0044,.009,.0044,pearl)
  for j in range(18):
   a=(j/18-.5)*pi
   ell(s*.079*cos(a),1.632+.018*cos(a),.057+.067*sin(a),.004,.004,.004,pearl,7,5)
 for x,y,z,h,c in [(.083,1.67,.046,.017,0xb4433a),(.101,1.686,.036,.011,pearl),(.098,1.654,.053,.01,0xe39a79),(-.078,1.642,.017,.01,pearl)]:
  for j in range(8):
   a=j*tau/8
   ell(x+.74*h*cos(a),y+.74*h*sin(a),z,.83*h,.39*h,.55*h,c,9,5,a)
  ell(x,y,z-.005,.53*h,.53*h,.56*h,gold)
 for j in range(3):
  for k in range(8+j*3):ell(.106+.006*j,1.672-k*.006,.047,.0021,.0036,.0021,gold if k%3 else pearl,7,4)
  ell(.106+.006*j,1.623-.018*j,.047,.0034,.011,.0034,0x80b8a4,8,6)
 for s in [-1,1]:
  sweep(lambda t:(s*.077,1.509-.012*t,-.035+.011*t),.0019,gold,5,5)
 for s in [-1,1]:ell(.031*s+.0028,1.551,-.1119,.00093,.00089,.00076,0xffffff,8,6)
 export('pin')
 jade=0x64979e;ink=0x1d425b;bone=0xffefcf;silk=0xc3dce4;wine=0x9e4136;skin=0xeabea3
 # Continuous round-necked robe. Keep the braid on the actual folded surface.
 rows=[]
 for y,w,d,z,c,f in [
  (.132,.253,.211,.014,ink,.009),(.113,.266,.218,.014,ink,.009),(.121,.269,.222,.014,gold,.009),
  (.127,.268,.221,.014,ink,.009),(.157,.265,.219,.014,ink,.009),(.163,.266,.22,.014,gold,.009),
  (.169,.263,.217,.014,jade,.009),(.201,.26,.216,.014,jade,.009),(.208,.258,.214,.014,bone,.009),
  (.215,.258,.214,.013,ink,.009),(.223,.257,.213,.013,silk,.009),(.293,.248,.204,.012,silk,.011),
  (.405,.237,.191,.011,silk,.01),(.504,.224,.177,.011,silk,.012),(.61,.211,.163,.009,silk,.01),
  (.748,.202,.155,.008,silk,.007),(.82,.195,.147,.008,silk,.006),(.92,.177,.134,.006,silk,.005),
  (.983,.159,.127,.004,silk,.005),(1.054,.154,.117,.001,silk,.006),(1.091,.153,.117,0,silk,.006),
  (1.135,.158,.128,-.003,silk,.004),(1.197,.17,.138,-.009,silk,.003),(1.236,.175,.136,-.012,silk,.003),
  (1.289,.184,.123,-.009,silk,.003),(1.324,.19,.115,-.003,silk,.002),(1.351,.184,.096,0,silk,.001),
  (1.369,.151,.086,.001,silk,.001),(1.386,.104,.077,.001,silk,0),(1.39,.09,.074,.001,gold,0),
  (1.392,.086,.073,.001,ink,0),(1.399,.073,.067,.001,ink,0),(1.402,.068,.065,.001,gold,0),
  (1.404,.061,.06,.001,bone,0),(1.404,.036,.038,.001,bone,0)]:
  rows.append((y,w,d,z,c,f,0))
 loft(rows,152,True,15)
 def seam(t,dx=0,depth=.0035):
  y=1.389-.255*t
  a=1.385*t**1.73+dx
  for p,q in zip(rows[1:],rows[2:]):
   if p[0]<=y<=q[0]:
    w,d,z,_,fl,_=[v+(u-v)*(y-p[0])/(q[0]-p[0]) for v,u in zip(p[1:],q[1:])]
    fold=fl*(sin(a*15+.38*sin(5*a+y*4)+y*3)+.37*sin(a*30+y*3))
    return (w+fold+depth)*sin(a),y,z-(d+fold+depth)*cos(a)
 for dx,c,r in [(0,ink,.0067),(.044,gold,.0017),(-.044,gold,.0017)]:
  sweep(lambda t:seam(t,dx),r,c,46,8)
 for j in range(4):
  t=.095+j*.235
  for s in [-1,1]:
   sweep(lambda b:seam(t+.011*sin(tau*b)+.048*s*b*t,s*.124*b,.010),.0023,ink,16,5)
  ell(*seam(t,0,.012),.006,.005,.005,gold)
 # Small pendant suspended from the side fastening.
 for j in [-1,1]:
  sweep(lambda t:(.147+.008*j+.015*t,1.12-.387*t,-.066-.045*t),.0028,wine,22,6)
 ell(.16,.736,-.113,.019,.027,.011,0x9cc8ab)
 ell(.16,.77,-.112,.008,.009,.008,gold)
 for j in range(9):sweep(lambda t:(.16+(j-4)*.0028*(.25+t),.715-.096*t,-.114-.006*t),.0019,wine,9,4)
 export('robe')
 for k,name in [(-1,'left'),(1,'right')]:
  loft([(y,w,d,0,c,f,k*x) for y,w,d,c,f,x in [
  (-.531,.05,.055,bone,.001,.043),(-.533,.103,.112,bone,.002,.044),(-.527,.105,.114,gold,.002,.044),
  (-.52,.105,.114,ink,.002,.044),(-.477,.102,.11,ink,.002,.042),(-.471,.102,.109,gold,.002,.042),
  (-.464,.099,.107,bone,.002,.042),(-.424,.093,.101,jade,.003,.041),(-.418,.092,.1,gold,.003,.041),
  (-.411,.092,.1,silk,.003,.04),(-.351,.082,.097,silk,.007,.036),(-.321,.077,.09,silk,.009,.031),
  (-.29,.081,.096,silk,.005,.032),(-.251,.078,.096,silk,.004,.028),(-.148,.079,.098,silk,.003,.019),
  (-.055,.082,.1,silk,.004,.007),(.004,.075,.095,silk,.003,-.002),(.026,.061,.081,silk,.002,-.02),(.045,.046,.062,silk,.001,-.042),(.051,.002,.002,silk,0,-.064)]],60,True,9)
  loft([(y,w,d,-.012,skin,0,k*.045) for y,w,d in [(-.61,.017,.036),(-.573,.022,.041),(-.534,.023,.03),(-.46,.026,.034)]],18)
  for j in range(4):
   l=[.076,.08,.072,.059][j]
   sweep(lambda t:(k*(.047-.024*t*t),-.596-l*t,-.041+.019*j+.006*t),lambda t:.0098-.0026*t,skin,8,8)
   ell(k*.023,-.596-l,-.035+.019*j,.007,.007,.007,skin,8,5)
  sweep(lambda t:(k*(.039-.021*t),-.551-.067*t,-.039-.025*sin(pi*t*.65)),lambda t:.014-.005*t,skin,10,8)
  ell(k*.018,-.618,-.061,.009,.009,.009,skin,8,5)
  export(name,offset=(k*.178,1.322,0))
 loft([(y,w,d,z,c,0,0) for y,w,d,z,c in [(-.765,.043,.112,-.051,0x282126),(-.756,.046,.117,-.051,0x362a25),(-.742,.048,.119,-.051,bone),(-.733,.048,.119,-.051,ink),(-.718,.05,.119,-.051,ink),(-.69,.047,.11,-.05,ink),(-.673,.043,.074,-.014,ink),(-.67,.042,.061,0,gold),(-.66,.042,.056,0,ink),(-.65,.041,.054,0,0x262332),(-.33,.064,.069,0,ink)]],28)
 export('shoe',offset=(.085,.77,0))
 (root/'src/portrait.json').write_text(json.dumps(out,separators=(',',':')))
 bpy.ops.wm.save_as_mainfile(filepath=str(root/'modeling'/'游园人·月白.blend'),compress=True)
