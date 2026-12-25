"""Blender asset workshop. Geometry units are metres. Local front faces -Z in game."""
import bpy, json, base64, struct, math, pathlib
from math import pi, sin, cos, sqrt
from mathutils import Vector
base=pathlib.Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
assets={}
mats={}
def start():
 global vs,fs,cols
 vs=[];fs=[];cols=[]
def vertex(p,c):
 vs.append((p[0],-p[2],p[1]));cols.append(c)
def rings(rows,n=32):
 first=len(vs)
 for i,row in enumerate(rows):
  for j in range(n): vertex(*row(j*2*pi/n))
  if i:
   for j in range(n):
    a=first+(i-1)*n+j;b=first+(i-1)*n+(j+1)%n
    fs.append((a,b,b+n,a+n))
def finish(name,loc):
 mesh=bpy.data.meshes.new(name)
 mesh.from_pydata(vs,[],fs);mesh.update()
 ob=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(ob);ob.location=loc
 colors=list(dict.fromkeys(cols))
 for c in colors:
  if c not in mats:
   mat=bpy.data.materials.new('pigment.'+c)
   mat.diffuse_color=tuple((k/255)**2.2 for k in bytes.fromhex(c))+(1.,)
   mats[c]=mat
  mesh.materials.append(mats[c])
 for p in mesh.polygons:
  p.material_index=colors.index(cols[p.vertices[0]]);p.use_smooth=True
 mesh.calc_loop_triangles()
 raw=bytearray()
 for v,c in zip(mesh.vertices,cols):
  x,y,z=v.co;nx,ny,nz=v.normal
  raw+=struct.pack('<3f3b',x,z,-y,round(127*nx),round(127*nz),round(-127*ny))+bytes.fromhex(c)
 ids=b''.join(struct.pack('<3H',*tri.vertices) for tri in mesh.loop_triangles)
 assets[name]=[base64.b64encode(r).decode() for r in (raw,ids)]
 print(name,len(mesh.vertices),len(mesh.loop_triangles))
 start()
start()
def loft(rows,c,n=40,fold=0,num=16):
 def row(y,xr,zr,x=0,z=0,f=1):
  def v(a):
   d=1+fold*f*(cos(num*a)+.32*sin(num*2*a+.4))
   return (x+xr*d*sin(a),y,z+zr*d*cos(a)),c
  return v
 rings([row(*r) for r in rows],n)
def ell(x,y,z,w,h,d,c,n=16,rot=0):
 def row(t):
  def v(a):
   X=sin(a)*cos(t)*w;Y=sin(t)*h
   return (x+X*cos(rot)-Y*sin(rot),y+X*sin(rot)+Y*cos(rot),z+d*cos(a)*cos(t)),c
  return v
 rings([row((i/(n//2)-.5)*pi*.9999) for i in range(n//2+1)],n)
def strand(pts,r,c,n=7):
 def row(i):
  a=Vector(pts[i])
  direction=(Vector(pts[min(i+1,len(pts)-1)])-Vector(pts[max(i-1,0)])).normalized()
  u=direction.cross(Vector((0,0,1)) if abs(direction.z)<.92 else Vector((1,0,0))).normalized()
  v=direction.cross(u)
  return lambda t:(a+r*(cos(t)*u+sin(t)*v),c)
 rings([row(i) for i in range(len(pts))],n)
def band(y,w,d,h,c,x=0,z=0,fold=0):
 loft([(y-h/2,w*.994,d*.994,x,z),(y-h*.33,w,d,x,z),(y+h*.33,w,d,x,z),(y+h/2,w*.994,d*.994,x,z)],c,96 if fold else 40,fold)
ink='112934';silk='126064';light='39847B';gold='DBAB57';glow='F8DB92';ivory='F5EAD1';hair='211923';skin='E7AE87';red='B6372A'
# Pleated outer coat, an inner skirt, bound hem and embroidered cloud medallion
loft([(.14,.01,.01),(.15,.313,.252),(.23,.306,.245),(.62,.222,.173),(.88,.181,.128)],ink,96,.047)
loft([(.221,.313,.24),(.24,.323,.253),(.32,.309,.244),(.45,.279,.215),(.7,.213,.168,0,0,.7),(.86,.177,.135,0,0,.4),(.96,.145,.116,0,0,.1),(1,.146,.107,0,0,0)],silk,112,.052)
for y,w,d,h,c in [(.224,.326,.253,.014,gold),(.249,.326,.255,.027,ink),(.272,.322,.254,.009,glow),(.29,.319,.252,.006,gold),(.16,.316,.255,.014,gold)]:
 band(y,w,d,h,c,fold=.052 if y>.2 else .047)
for j in range(24):
 t=j*pi/12;a=1+.052*(cos(t*16)+.32*sin(t*32+.4))
 ell(.31*a*sin(t),.324,.245*a*cos(t),.008,.016,.008,gold,8)
loft([(.93,.142,.111),(.99,.153,.111),(1.13,.168,.124),(1.26,.19,.13),(1.325,.213,.112),(1.37,.172,.09),(1.405,.084,.075)],silk,60,.009)
for y,w,d,h,c in [(.944,.164,.125,.107,ink),(.997,.163,.125,.012,gold),(.898,.168,.127,.015,gold),(.977,.166,.128,.012,red),(1.408,.087,.078,.058,ivory),(1.387,.113,.092,.022,ink),(1.397,.104,.09,.007,gold)]:
 band(y,w,d,h,c)
for k in (-1,1):
 strand([(k*.08,1.4,-.037),(k*.068,1.35,-.096),(k*.04,1.31,-.121),(-k*.116,1.185,-.099)],.014,ink)
 strand([(k*.08,1.4,-.052),(k*.068,1.35,-.109),(k*.04,1.31,-.134),(-k*.116,1.185,-.113)],.0035,gold)
 for i in range(3):
  strand([(k*(.026+j*.009),1.33-i*.027-.021*sin(j*.29),.122-.00024*j*j+i*.005) for j in range(17)],.0034,gold if i!=1 else light)
for r in [.083,.092]:
 strand([(r*sin(j*pi/20),1.156+r*cos(j*pi/20),.132-.018*sin(j*pi/20)**2) for j in range(41)],.0035,gold)
for j in range(8):
 t=j*pi/4
 ell(.042*sin(t),1.156+.042*cos(t),.135-.01*sin(t)**2,.012,.031,.004,glow,10,-t)
ell(0,1.156,.138,.016,.016,.009,red)
for k in (-1,1):
 ell(k*.127,.928,.081,.027,.032,.017,gold)
 for i in range(3):strand([(k*.127,.918,.09),(k*(.142+.011*i),.827,.123),(k*(.146+.016*i),.721,.127)],.006,red)
# face, eyes, coiled hair and gilt ornaments
loft([(1.39,.065,.064),(1.49,.061,.064)],skin)
loft([(1.434,.01,.012,0,-.066),(1.451,.051,.067,0,-.047),(1.498,.093,.094,0,-.027),(1.56,.111,.109,0,-.018),(1.626,.115,.108,0,-.017),(1.68,.098,.098),(1.724,.001,.001)],skin)
for k in [-1,1]:
 ell(k*.104,1.535,-.006,.018,.032,.019,skin)
 ell(k*.112,1.491,-.013,.006,.023,.007,gold)
 ell(k*.112,1.46,-.013,.008,.012,.008,ivory)
 ell(k*.045,1.557,-.119,.021,.007,.006,hair,14,k*.08)
 ell(k*.043,1.559,-.125,.002,.002,.001,ivory,8)
 strand([(k*.022,1.58,-.124),(k*.049,1.585,-.118),(k*.073,1.58,-.103)],.0037,hair)
ell(0,1.532,-.125,.012,.023,.009,skin)
ell(0,1.49,-.122,.022,.004,.003,'B05045')
ell(0,1.614,.021,.132,.145,.139,hair,32)
for k in [-1,1]:
 ell(.061*k,1.663,-.062,.078,.048,.068,hair,20,-k*.59)
 for i in range(6):
  strand([(k*.014,1.714-i*.006,-.084-i*.004),(k*.105,1.684-i*.011,-.071-i*.002),(k*.123,1.619-i*.014,-.018),(k*.11,1.59-i*.007,.067),(k*.03,1.678,.141)],.006,'3C2930')
ell(0,1.756,.076,.088,.082,.078,hair,24)
for j in range(7):ell(0,1.736+j*.01,.079,.094,.019,.075,'302029',14,.41)
band(1.732,.094,.082,.014,gold,0,.069)
strand([(-.181,1.731,.084),(.184,1.791,.084)],.005,gold)
for i in range(5):
 a=i*2*pi/5
 ell(.106+.027*sin(a),1.746+.027*cos(a),.117,.019,.023,.018,red,12,-a)
ell(.106,1.746,.136,.012,.012,.012,glow)
for i in range(3):
 x=.141+i*.012
 strand([(x,1.782,.082),(x,1.62+i*.025,.08)],.0017,gold,5)
 ell(x,1.62+i*.025,.08,.005,.013,.005,ivory,10)
for k in [-1,1]:
 strand([(k*.014,1.72,.14),(k*.046,1.594,.168),(k*.031,1.43,.141),(k*.063,1.337,.154)],.012,red)
finish('robe',(0,0,0))
for k,name in [(-1,'left'),(1,'right')]:
 loft([(-.546,.094,.103,k*.073,0),(-.514,.106,.12,k*.073,0),(-.294,.072,.085,k*.042,0),(-.102,.081,.091,k*.012,0),(-.022,.072,.083),(.028,.048,.052,-k*.023),(.039,.01,.01,-k*.04)],silk,48,.022,10)
 for y,w,h,c in [(-.527,.107,.048,ink),(-.497,.107,.009,gold),(-.479,.103,.012,light),(-.461,.099,.006,glow)]:
  band(y,w,w*1.16,h,c,k*.074)
 ell(k*.084,-.576,-.011,.031,.073,.052,skin)
 for i in range(4):ell(k*.084,-.627+abs(i-1.5)*.007,-.048+i*.021,.015,.033,.012,skin,10)
 finish(name,(k*.2,0,1.332))
# Turned marble fountain, three fluted lips with a scalloped underside
stone='F3E5CC';edge='D1B998';dark='918771'
def profile(profile,c,n=64,amp=0,f=18):
 loft([(y,r,r) for y,r in profile],c,n,amp,f)
profile([(.1,1.22),(.69,1.22),(.72,1.26),(.795,1.26),(.805,1.17),(.9,1.1),(.93,.84),(.99,.84),(1,.53)],edge)
for i,(y,r) in enumerate([(1,1.81),(1.96,1.23),(2.92,.77)]):
 profile([(y,.43-i*.058),(y+.09,.42-i*.064),(y+.18,.31-i*.042),(y+.33,.28-i*.051),(y+.43,.42-i*.071)],stone,88,.063,16)
 profile([(y+.37,.13),(y+.43,r*.37),(y+.55,r*.69),(y+.73,r*.92),(y+.83,r),(y+.9,r),(y+.92,r*.93),(y+.79,r*.79),(y+.68,r*.5),(y+.64,.01)],stone,128,.026,24)
 profile([(y+.846,r*1.011),(y+.884,r*1.015)],gold,128,.026,24)
 for j in range(24):
  a=pi*j/12
  strand([(r*k*sin(a),y+h,r*k*cos(a)) for k,h in [(.29,.38),(.77,.569),(.913,.703),(1.036,.828)]],.023,edge)
profile([(3.55,.23),(3.79,.23),(3.91,.16),(4.08,.12),(4.16,.16),(4.22,.106),(4.23,.02)],gold,64,.09,10)
finish('cascade',(3.6,0,0))
# Modular baroque shell and scrolls, front faces +Z
for j in range(-6,7):
 a=j*.194
 ell(.44*sin(a),.49*cos(a),.061,.115,.5,.147,stone,14,-a)
 strand([(.13*sin(a),.13*cos(a),.175),(.56*sin(a),.56*cos(a),.205),(.93*sin(a),.93*cos(a),.117)],.018,edge)
for k in [-1,1]:
 strand([(k*(.68+.44*(1-i/48)*cos(i*.219)),-.122+.44*(1-i/48)*sin(i*.219),.146) for i in range(47)],.061,edge,9)
ell(0,0,.221,.217,.174,.107,stone)
finish('shell',(-2,0,1))
for j in range(12):
 t=j*pi/6
 for k in range(2):
  a=t+k*.27;r=.97+k*.12
  ell(r*sin(a),.17+k*.27,r*cos(a),.21,.26,.21,edge if k==0 else stone,10)
profile([(0,1),(.08,1.1),(.14,.97),(.5,1.19),(.64,1.48),(.73,1.55),(.79,1.41),(.85,1.62),(.98,1.65),(1,.02)],stone,36)
finish('capital',(-2,0,0))
bpy.ops.wm.save_as_mainfile(filepath=str(base/'御园构件.blend'),compress=True)
(base.parent/'src'/'workshop.json').write_text(json.dumps(assets,separators=(',',':')))
