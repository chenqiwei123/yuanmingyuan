"""Blender 5.3. Construct & export the costumed visitor, in metres.
The face input is a head-only cut of the CC0 MakeHuman system mesh and targets.
All garment, shoes, hair and jewellery geometry is built here in Y-up coordinates.
"""
import bpy, math, json, struct, base64, random
from math import sin,cos,pi,exp,sqrt
from mathutils import Vector
from pathlib import Path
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
 mesh=bpy.data.meshes.new(name)
 mesh.from_pydata([(x,-z,y) for x,y,z in vs],[],fs)
 mesh.update()
 obj=bpy.data.objects.new(name,mesh)
 bpy.context.collection.objects.link(obj);obj.location=(offset[0],-offset[2],offset[1])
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
  Y=1.549+(y-5.785)*.112+.0033*smile
  Z=(.287-z)*.111-.005*max(0,min(1,(y-4.59)*2))
  if name=='eyes':Z-=.00264
  if y<4.75:
   factor=max(0,(4.75-y)/.39)
   Z=Z*(1-.47*factor)+.002*factor;x*=1-.56*factor
  if name=='brows':Y+=.0053;Z-=.0011
  vs.append((x*.112*(1-.052*exp(-((y-5.13)/.33)**2)),Y,Z))
  mouth=exp(-((y-5.162)/.092)**4-(X/.203)**4)*min(1,max(0,(z-1.18)*9))
  cheek=exp(-((X-.376)/.188)**2-((y-5.51)/.16)**2)*max(0,min(1,(z-.83)*4))
  cs.append((1,.994-mouth*.21-cheek*.107,.997-mouth*.145-cheek*.084) if name=='face' else rgb(0xefeae3 if name=='eyes' else 0x44312c))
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
 start=1.87-.74*cos(a)+.046*abs(sin(a))-.116*sin(2*a)**2+.044*exp(-(a/.18)**2)
 edge=max(0,1-v*10)**2
 r=start*(1-v)+.04*v;A=a+.15*sin(v*pi)*sin(a*2)
 ridge=.0022*cos(18*a+v*2)+.00072*sin(47*a+v*5)+f
 return (.084+ridge-.008*edge)*sin(r)*sin(A),1.558+(.123+ridge)*cos(r),-.019-(.113+ridge-.019*edge)*sin(r)*cos(A)+v*.041
patch(112,24,lock,lambda a,b:tint(0x241b1d,.86+.17*sin(a*tau*18+2*b)+.08*cos(73*a*tau)))
saved=(vs,fs,cs,uv)
vs,fs,cs,uv=[list(arr) for arr in saved]
ell(0,1.662,.055,.065,.06,.058,0x231a19,16,10)
export('hairDistant',reduce=.36)
vs,fs,cs,uv=saved
for j in range(165):
 u=(j+rng.random())/165
 sweep(lambda b:lock(u+.0049*sin(6*b+j),b*.96,.00096),lambda b:.00021+.00035*sin(pi*b),rng.choice([0x1b1518,0x32272a,0x40302b,0x211a1a]),15,3)
ell(0,1.662,.055,.059,.054,.043,0x1a1417,32,18)
for j in range(64):
 a=j/64*tau
 def coil(t):
  u=t*tau
  r=.049+.023*cos(a+u*.63)+.002*sin(4*u+a)
  return r*cos(u),1.664+r*sin(u)*.9,.058+.041*sin(a+.63*u)+.012*sin(u*2)
 sweep(coil,.0037 if j%4==0 else .00135,rng.choice([0x1b1517,0x271f1f,0x372927]),28,4)
for s in [-1,1]:
 for j in range(17):
  sweep(lambda t:(s*(.059+.017*sin(t*2.36)+.00037*j),1.63-(.153+.029*cos(j))*t,-.052-.01*cos(t*4+j*.15)+.02*t+.006*sin(t*6+j*.38)),lambda t:.00105*(1-t)+.00013,0x281c1b,14,4)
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
jade=0x488781;ink=0x153b46;bone=0xf5e6c9;silk=0xb7d2c4;wine=0x9e4136;skin=0xeabea3
# The hem, lining, pleat valleys and raised braid have individual cross sections.
rows=[]
for i,(y,w,d,c,f) in enumerate([
 (.134,.279,.246,ink,.012),(.116,.292,.254,ink,.014),(.122,.299,.259,gold,.014),(.129,.3,.26,ink,.014),
 (.154,.298,.26,ink,.014),(.157,.299,.261,gold,.014),(.163,.297,.259,ink,.014),(.17,.296,.258,jade,.014),
 (.22,.286,.249,jade,.014),(.238,.282,.243,jade,.014),(.242,.282,.243,gold,.014),(.247,.281,.242,jade,.014),
 (.32,.264,.225,jade,.014),(.41,.242,.206,jade,.015),(.52,.226,.181,jade,.013),(.66,.204,.16,jade,.012),
 (.75,.18,.138,jade,.009),(.87,.159,.115,jade,.004),(.977,.127,.098,ink,.003)]):
 rows.append((y,w,d,.01,c,f,0))
loft(rows,152,True,26)
loft([(y,w,d,z,c,f,0) for y,w,d,z,c,f in [
 (.747,.216,.171,.008,ink,.006),(.754,.217,.172,.008,gold,.006),(.76,.216,.171,.008,ink,.006),
 (.79,.213,.167,.008,ink,.006),(.795,.213,.167,.008,bone,.006),(.8,.212,.167,.008,silk,.006),
 (.89,.188,.146,.006,silk,.005),(.965,.154,.129,0,silk,.005),(1.025,.142,.114,0,silk,.006),
 (1.09,.14,.113,-.002,silk,.004),(1.153,.148,.125,-.007,silk,.004),(1.23,.165,.142,-.015,silk,.003),
 (1.275,.173,.137,-.012,silk,.003),(1.321,.191,.114,-.003,silk,.003),(1.356,.202,.089,0,silk,.002),
 (1.374,.17,.081,0,silk,.002),(1.39,.09,.078,.001,silk,.002),(1.396,.075,.072,.001,ink,0),
 (1.414,.067,.065,.001,ink,0),(1.418,.067,.065,.001,gold,0),(1.422,.066,.064,.001,bone,0),(1.418,.039,.037,.001,bone,0)]],100,True)
loft([(y,w,d,0,c,.001,0) for y,w,d,c in [(1,.155,.129,ink),(1.007,.156,.13,gold),(1.012,.155,.129,wine),(1.052,.149,.127,wine),(1.06,.148,.125,gold),(1.066,.147,.124,ink)]],72)
# Front placket follows the collar, across the chest.
for dx,c,r in [(0,ink,.009),(.009,gold,.0022),(-.009,gold,.0022)]:
 sweep(lambda t:(dx+.157*t,1.396-.222*t,-.072-.073*sin(t*pi)+.018*t*t),r,c,22,7)
for j in range(4):
 t=.13+j*.166
 for s in [-1,1]:
  ell(.157*t+s*.0087,1.396-.222*t+s*.005,-.079-.073*sin(t*pi)+.018*t*t,.012,.004,.005,gold,9,6,.58)
# Ribbon falls and a carved jade toggle.
for s in [-1,1]:
 for i in range(2):
  X=s*(.062+.011*i)
  sweep(lambda t:(X+s*.049*t+.015*sin(7*t),1.054-t*(.428-.074*i),-.127-.052*t),.003, wine if i else gold,24,5)
 ell(s*.122,.645,-.178,.022,.029,.011,0x9cc8ab)
 ell(s*.122,.676,-.178,.008,.009,.008,gold)
 for j in range(8):sweep(lambda t:(s*.122+(j-3.5)*.0027*(.25+t),.62-.099*t,-.177-.018*t),.0019,wine,6,4)
export('robe')
for k,name in [(-1,'left'),(1,'right')]:
 loft([(y,w,d,0,c,f,k*x) for y,w,d,c,f,x in [
 (-.531,.05,.055,bone,.001,.043),(-.533,.103,.112,bone,.002,.044),(-.527,.105,.114,gold,.002,.044),
 (-.52,.105,.114,ink,.002,.044),(-.477,.102,.11,ink,.002,.042),(-.471,.102,.109,gold,.002,.042),
 (-.464,.099,.107,bone,.002,.042),(-.424,.093,.101,jade,.003,.041),(-.418,.092,.1,gold,.003,.041),
 (-.411,.092,.1,silk,.003,.04),(-.351,.082,.097,silk,.007,.036),(-.321,.077,.09,silk,.009,.031),
 (-.29,.081,.096,silk,.005,.032),(-.251,.078,.096,silk,.004,.028),(-.148,.079,.098,silk,.003,.019),
 (-.055,.082,.1,silk,.004,.007),(.004,.077,.095,silk,.003,-.002),(.036,.065,.082,silk,.002,-.014),(.054,.042,.047,silk,.001,-.025),(.06,.002,.002,silk,0,-.027)]],60,True,9)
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
bpy.ops.wm.save_as_mainfile(filepath=str(root/'modeling'/'清晖·游园人.blend'),compress=True)
