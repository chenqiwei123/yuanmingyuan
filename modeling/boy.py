"""Wardrobe for the topknotted visitor. Rig-space Y up, looking toward -Z.
Run through portrait.py -- --boy in Blender. No bitmaps from the SKP are used.
"""
from math import sin,cos,sqrt,pi,tau

def make_boy(ell,loft,sweep,patch,export,tint):
    linen=0xcdb79d
    light=0xeddcc2
    binding=0xfff1d5
    wool=0x614331
    shade=0x3c2b26
    slate=0x486069
    edge=0x263c43
    collar=0x374c4c
    skin=0xe6b391
    # A compact, twisted knot and individual flyaway hairs.
    ell(0,1.681,.031,.044,.033,.041,0x22181a,52,32)
    # Swept ridges running all the way over the bun, including its crown.
    for j in range(55):
        a=j*tau/55
        def crown(t):
            u=t*pi
            f=a+.61*sin(u)
            return .0446*cos(f)*sin(u),1.681+.0335*cos(u),.031+.0416*sin(f)*sin(u)
        sweep(crown,lambda t:.00081*sin(pi*t)+.00011,[0x21181b,0x4e3730,0x372722][j%3],24,4)
    for j in range(52):
        a=j*tau/52
        def winding(t):
            u=t*tau+.094*sin(a*3)
            r=.033+.009*cos(a+u)+.002*sin(3*u+a)
            return r*cos(u),1.682+.023*sin(a+u)+.0065*sin(u),.032+r*sin(u)
        sweep(winding,.00143,[0x1d1715,0x392c26,0x271d19,0x392720][j%4],24,5)
    for s in [-1,1]:
        for j in range(19):
            sweep(lambda t:(s*(.061+.011*sin(t*2.62)+.00021*j),1.601-(.065+.014*cos(j))*t,
                         -.052+.025*t+.003*sin(5*t+j*.31)),lambda t:.00062*(1-t)+.00015,0x302626,15,4)
    export('hair')
    # Cloth cord spiralling around the base of the bun, no metal hair ornaments.
    for i in range(5):
        sweep(lambda t:(.041*cos(t*tau),1.663+.0022*i+.002*sin(t*tau+i*.44),.03+.04*sin(t*tau)),
              .0025,slate if i%2 else edge,37,7)
    for s in [-1,1]:
        sweep(lambda t:(s*(.006+.037*sin(t*3.8)),1.666+.009*sin(t*5.4)-.051*t*t,.071+.032*t),.004,slate,17,6)
    export('pin')
    rows=[
        (.591,.25,.207,0,0xb59b79,.007),(.588,.264,.218,0,0x927659,.009),
        (.595,.267,.219,0,linen,.009),(.608,.265,.218,0,light,.009),
        (.614,.265,.218,0,linen,.009),(.665,.258,.211,0,linen,.009),
        (.721,.247,.202,0,linen,.011),(.797,.232,.186,0,linen,.011),
        (.924,.196,.154,0,linen,.008),(.953,.181,.143,0,linen,.003),
        (1.008,.173,.133,0,linen,.002),(1.05,.18,.141,0,linen,.008),
        (1.073,.187,.146,0,linen,.007),(1.091,.18,.139,0,linen,.005),
        (1.14,.194,.143,0,linen,.006),(1.226,.191,.141,0,linen,.004),
        (1.296,.197,.129,0,linen,.003),(1.33,.196,.109,0,linen,.002),
        (1.352,.173,.095,0,linen,.001),(1.375,.12,.079,0,light,.001),
        (1.39,.076,.072,0,binding,.001),(1.4,.045,.042,0,binding,0)]
    loft([(*r,0) for r in rows],140,True,13)
    # Tailored folded lapels and panel seam. Fit their depth to the same folded loft.
    def point(angle,y,offset):
        for a,b in zip(rows[1:],rows[2:]):
            if a[0]<=y<=b[0]:
                w,d,fl=[a[i]+(b[i]-a[i])*(y-a[0])/(b[0]-a[0]) for i in [1,2,5]]
                f=fl*(sin(angle*13+.38*sin(5*angle+y*4)+y*3)+.37*sin(angle*26+y*3))
                return (w+f+offset)*sin(angle),y,-(d+f+offset)*cos(angle)
        raise ValueError(y)
    for s in [1,-1]:
        def lapel(u,t):
            y=1.395-(.165 if s==1 else .398)*t
            a=s*(.891*(1-t)**3+.30-.57*t-(.825*t*t if s==-1 else 0))
            return point(a+s*(u-.45)*(.514+.3*(1-t)**4),y,.005+(s==-1)*.008+.004*sin(pi*u))
        patch(32,91,lapel,lambda u,t:tint(binding if u<.16 else edge if u<.22 or u>.945 else collar,1+.09*sin(u*23)),s==1)
        for u,c in [(.14,binding),(.93,0xb49b79)]:
            sweep(lambda t:lapel(u,t),.0019,c,35,5)
        # Double couched silk edging, tiny lozenges and seed stitches.
        for u,c in [(.261,0xd4b480),(.852,0xb7a17d)]:
            sweep(lambda t:lapel(u,t),.00114,c,95,6)
        for j in range(10 if s==1 else 18):
            q=(j+.47)/(10 if s==1 else 18)
            for side in [-1,1]:
                def braid(t):
                    return lapel(.556+side*.195*sin(t*pi),q+(t-.5)*(.076 if s==1 else .044))
                sweep(braid,.0009,0xc9ae77,10,5)
            ell(*lapel(.556,q),.00193,.00187,.00193,0xe5cb96,8,6)
    for u in [0,.03]:
        sweep(lambda t:point(1.169-.14*t+u,.987-.388*t,.0024),.0022,0xc3a580,26,6)
    # Broad belt, layered binding, side knot and the two free ends.
    for j in range(4):
        def belt(u,b):
            a=(u-.5)*tau
            y=.945+.021*j+.034*b+.008*sin(2*a+.41*j)+.016*cos(a+.21*j)
            return (.202-.003*j+.002*sin(b*8))*sin(a),y,-(.157-.002*j+.002*sin(b*8))*cos(a),u,b*.2
        patch(102,7,belt,lambda u,b:tint([edge,slate,0x536d76,0x485e68][j],.85+.2*sin(b*pi)),True)
    ell(.125,.996,-.134,.049,.033,.037,slate,23,16,-.38)
    for j in range(6):
        sweep(lambda t:(.124+.035*cos(t*tau),.981+j*.006+.013*cos(t*tau),-.134+.031*sin(t*tau)),.004,edge if j%2 else slate,20,7)
    for j in [-1,1]:
        def tie(u,t):
            x=.122+j*(.002+.042*sin(t*2.23))+.053*(u-.5)+.012*sin(8*t+.3*j)
            y=.984-(.253+.056*j)*t+.013*u*t
            z=-.156-.064*t+.019*j*t+.006*sin(u*7+t*4)+.019*sin(t*4.1)
            return x,y,z,u,t
        patch(12,28,tie,lambda u,t:tint(edge if u<.1 or u>.91 else slate,.955+.15*sin(u*7+t*4)))
        for i in range(13):
            x,y,z=tie(i/12,1)[:3]
            sweep(lambda t:(x+.003*sin(4*t+i),y-(.029+.006*cos(i))*t,z-.006*t),.0013,slate,5,4)
    # Collar stand and neck share the torso pivot, overlapping the jaw through head turns.
    loft([(y,w,d,z,c,0,0) for y,w,d,z,c in [
        (1.349,.064,.06,0,binding),(1.387,.08,.072,0,binding),
        (1.404,.069,.067,.002,binding),(1.41,.06,.054,.005,light),
        (1.398,.055,.056,.009,0xd3a38a),(1.42,.054,.058,.011,skin),
        (1.448,.057,.063,.011,skin),(1.465,.067,.067,.009,skin),
        (1.496,.07,.067,.009,skin)]],54)
    export('robe')
    for k,name in [(-1,'left'),(1,'right')]:
        arm=[(-.503,.048,.047,binding,0,.05),(-.51,.119,.126,binding,.002,.053),
             (-.503,.121,.129,light,.002,.053),(-.497,.12,.127,0xb59b79,.003,.052),
             (-.492,.121,.127,binding,.003,.051),(-.423,.117,.118,binding,.004,.045),
             (-.411,.124,.123,light,.004,.043),(-.403,.124,.124,0xc7af91,.004,.043),
             (-.398,.11,.115,linen,.007,.043),(-.355,.099,.111,linen,.007,.038),
             (-.314,.091,.1,linen,.011,.034),(-.299,.099,.106,linen,.008,.033),
             (-.267,.096,.097,linen,.006,.033),(-.234,.092,.108,linen,.009,.032),
             (-.17,.089,.103,linen,.005,.021),(-.102,.091,.108,linen,.004,.015),
             (-.038,.09,.104,linen,.004,.008),(.014,.075,.089,linen,.003,-.007),
             (.039,.058,.077,linen,.001,-.021),(.05,.001,.001,linen,0,-.048)]
        loft([(y,w,d,0,c,f,k*x) for y,w,d,c,f,x in arm],76,True,9)
        loft([(y,w,d,-.01,skin,0,k*.045) for y,w,d in [(-.612,.018,.039),(-.584,.025,.044),(-.531,.024,.032),(-.452,.029,.035)]],28)
        for j in range(4):
            length=[.073,.08,.072,.055][j]
            sweep(lambda t:(k*(.047-.024*t*t),-.596-length*t,-.041+.019*j+.006*t),lambda t:.0108-.0033*t,skin,10,9)
            ell(k*.023,-.596-length,-.035+.019*j,.0075,.0075,.0075,skin)
        sweep(lambda t:(k*(.039-.021*t),-.551-.067*t,-.039-.025*sin(pi*t*.65)),lambda t:.014-.005*t,skin,10,8)
        ell(k*.018,-.618,-.061,.009,.009,.009,skin)
        for y,color in [(-.476,slate),(-.461,0xaf8e5c),(-.453,slate),(-.431,slate)]:
            def hem(t):
                a=t*tau
                return k*.05+.123*sin(a),y+.0013*cos(11*a),-.128*cos(a)
            sweep(hem,.0018,color,89,6)
        export(name,offset=(k*.178,1.322,0))
    pants=[(-.695,.049,.056,light,0),(-.592,.048,.056,light,.002),(-.526,.057,.066,light,.003),
           (-.497,.06,.072,collar,.003),(-.486,.07,.076,wool,.005),(-.473,.072,.076,shade,.003),
           (-.463,.084,.096,wool,.007),(-.434,.096,.108,wool,.011),(-.404,.092,.105,wool,.01),
           (-.39,.085,.109,wool,.012),(-.361,.096,.105,wool,.009),(-.327,.092,.118,wool,.006),
           (-.284,.092,.124,wool,.01),(-.207,.097,.133,wool,.009),(-.129,.102,.136,wool,.007),
           (-.065,.105,.124,wool,.007),(.055,.09,.109,wool,.005),(.175,.079,.074,wool,0)]
    loft([(y,w,d,.009,c,f,0) for y,w,d,c,f in pants],72,True,11)
    for i in range(6):
        def wrap(u,b):
            a=u*tau
            y=-.679+.031*i+b*.039+.013*sin(a+i*1.31)
            r=.051+.0024*i+.002*sin(pi*b)
            return r*sin(a),y,.009-(r+.011)*cos(a)
        patch(42,6,wrap,lambda u,b:tint(light,.76+.22*sin(pi*b)),True)
    export('trouser',offset=(.098,.77,0))
    loft([(y,w,d,z,c,f,0) for y,w,d,z,c,f in [
        (-.77,0,0,-.052,shade,0),(-.769,.053,.125,-.05,shade,0),(-.759,.058,.133,-.051,wool,0),
        (-.745,.059,.134,-.051,light,0),(-.735,.059,.133,-.051,light,0),(-.731,.06,.134,-.051,shade,0),
        (-.705,.062,.133,-.051,0x705342,.001),(-.697,.061,.122,-.053,wool,.001),(-.686,.057,.112,-.042,wool,.001),
        (-.668,.056,.084,-.021,wool,.001),(-.656,.053,.071,0,shade,0),(-.651,.051,.065,0,light,0)]],54)
    for j in range(31):
        a=tau*j/31
        ell(.059*sin(a),-.74,-.051-.134*cos(a),.002,.003,.002,0x9f8064,6,5)
    export('shoe',offset=(.098,.77,0))
    # Separate left and right leg instances in the editable source.
    import bpy
    for name in ['trouser','shoe']:
        other=bpy.data.objects[name].copy()
        other.location.x*=-1
        bpy.context.collection.objects.link(other)
