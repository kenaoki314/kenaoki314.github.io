"""Run with Blender 4.5 in background mode. +X forward, +Z up, metres in source."""
import bpy, bmesh, math, random
from math import pi, sin, cos
from pathlib import Path
from mathutils import Vector
root = Path(__file__).resolve().parents[2]
source = root / 'art/blender'
web = root / 'public/assets/models'
for folder in source,web:
    folder.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
def paint(name, hexcode, metallic=0, rough=.43):
    m=bpy.data.materials.new(name)
    c=tuple((v/255)**2.2 for v in bytes.fromhex(hexcode))+(1,)
    m.diffuse_color=c
    m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value=c
    p.inputs['Metallic'].default_value=metallic
    p.inputs['Roughness'].default_value=rough
    return m
ivory=paint('Ceramic ivory','e4e1d6',.16)
white=paint('Silica white','faf9f3',.12)
grey=paint('Composite','989b9e',.35)
titanium=paint('Brushed Ti','797f88',.78,.31)
shield=paint('Heat tiles','23262a',.22)
black=paint('Graphite','101317',.15)
glass=paint('Cockpit smoked glass','183248',.68,.1)
orange=paint('Saffron enamel','ff6220',.16)
soot=paint('Carbon lining','101116',0,.96)
soot.node_tree.nodes.get('Principled BSDF').inputs['Specular IOR Level'].default_value=.015
red=paint('Vermilion','cc2421')
gold=paint('MLI','e4a33e',.63)
solar=paint('Solar cells','253566',.51)
def finish(o,m,b=0):
    o.data.materials.append(m)
    if b:
        mod=o.modifiers.new('Machined edges','BEVEL')
        mod.width=b
        mod.segments=2 if low else 3
        mod.harden_normals=True
        o.modifiers.new('Face weighting','WEIGHTED_NORMAL')
    return o
def hull(name,verts,faces,m,b=0,smooth=False):
    data=bpy.data.meshes.new(name)
    data.from_pydata(verts,[],faces)
    bm=bmesh.new()
    bm.from_mesh(data)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    bm.to_mesh(data)
    bm.free()
    ob=bpy.data.objects.new(name,data)
    bpy.context.collection.objects.link(ob)
    for poly in data.polygons: poly.use_smooth=smooth
    return finish(ob,m,b)
def box(name,p,dim,m,b=.012,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=p)
    ob=bpy.context.object
    ob.name=name
    ob.data.transform(__import__('mathutils').Matrix.Diagonal((*dim,1)))
    ob.rotation_euler=rot
    return finish(ob,m,b)
def roundel(name,p,r,d,m,axis='X',r2=None):
    bpy.ops.mesh.primitive_cone_add(vertices=16 if low else 40,radius1=r,radius2=r2 if r2 is not None else r,depth=d,location=p,rotation=(0,pi/2,0) if axis=='X' else ((pi/2,0,0) if axis=='Y' else (0,0,0)))
    o=bpy.context.object;o.name=name
    for f in o.data.polygons: f.use_smooth=len(f.vertices)==4
    return finish(o,m)
def empty(name,p):
    obj=bpy.data.objects.new(name,None)
    bpy.context.collection.objects.link(obj)
    obj.location=p
def loft(name,stations,m,n=32):
    n=n//2 if low else n
    v=[];f=[]
    def q(a):return math.copysign(abs(a)**.77,a)
    for j,(x,w,z,h) in enumerate(stations):
        for i in range(n):
            t=2*pi*i/n
            v.append((x,w*q(cos(t)),z+h*q(sin(t))))
            k=j*n+i;l=j*n+(i+1)%n
            if j:f.append((k-n,l-n,l,k))
    f.extend([list(range(n)),list(range(len(v)-n,len(v)))])
    return hull(name,v,f,m,smooth=True)
def plate(name,outline,depth,m,b=.018,axis=(0,0,1)):
    n=len(outline)
    return hull(name,[(x+a*depth*t,y+c*depth*t,z+d*depth*t) for t in (-.5,.5) for x,y,z in outline for a,c,d in [axis]],
        [list(range(n)),list(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)],m,b)
def title(text,p,size,rotation):
    bpy.ops.object.text_add(location=p,rotation=rotation)
    o=bpy.context.object
    o.data.body=text;o.data.size=size;o.data.extrude=.002;o.data.align_x='CENTER';o.data.align_y='CENTER'
    finish(o,black)
    bpy.ops.object.convert(target='MESH')
def shuttle():
    stations=[(-3.94,1.27,.04,.79),(-3.7,1.42,.08,.89),(-2.55,1.52,.10,.99),(-1.1,1.46,.1,1.01),(.1,1.32,.08,.94),(1.35,1.08,.09,.83),(2.4,.89,.05,.7),(3.5,.69,-.065,.54),(4.3,.47,-.16,.375),(4.7,.29,-.21,.24),(4.89,.085,-.22,.1)]
    loft('Main body',stations,ivory,64)
    loft('Chine',[(x,w*1.012,z-h*.36,h*.68) for x,w,z,h in stations],shield,48)
    loft('Nose cap',[(4.18,.52,-.15,.416),(4.5,.413,-.18,.335),(4.82,.25,-.2,.22),(4.97,.09,-.22,.09),(4.99,.025,-.22,.04)],black)
    loft('Cockpit surround',[(.42,.8,.7,.24),(1.36,.87,.73,.44),(2.14,.81,.64,.54),(2.98,.66,.46,.445),(3.62,.49,.238,.24)],shield)
    loft('Cockpit',[(.82,.72,.77,.28),(1.48,.885,.75,.45),(2.17,.825,.68,.51),(2.94,.67,.49,.438),(3.46,.51,.34,.23)],glass)
    loft('Flight deck',[(.1,.76,.78,.25),(1.32,.88,.83,.4),(1.82,.74,1.01,.246),(2.15,.63,1.09,.136)],white)
    box('Windshield split',(2.81,0,.941),(1.5,.07,.055),titanium,.012,(0,.46,0))
    for side in (-1,1):
        def wing(name,pts,z,h,m,b=.015):
            plate(name,[(x,y*side,z+.055*y) for x,y in pts],h,m,b)
        wing('Delta spar',[(-3.97,1.04),(-3.77,4.14),(-3.17,4.31),(1.99,.79)],-.26,.26,black,.065)
        wing('Wing ceramic',[(-3.84,1),(-3.67,4.08),(-3.2,4.19),(1.6,.89)],-.109,.095,ivory)
        wing('Elevon seam',[(-3.53,1.41),(-3.46,4.05),(-3.4,4.06),(-3.46,1.41)],-.052,.02,shield,.003)
        wing('Marking',[(-3.7,3.5),(-3.67,3.78),(-2.63,3.78),(-2.23,3.5)],-.05,.021,orange)
        wing('Tip',[(-3.7,4.02),(-3.68,4.2),(-3.2,4.26),(-2.88,4.02)],-.045,.061,shield)
        def fin(name,pts,m,th):
            plate(name,[(x,side*(1.17+.44*z),z) for x,z in pts],th,m,.025,(0,side,0))
        fin('Stabilizer',[(-3.93,.16),(-4.21,2.31),(-3.43,2.31),(-1.06,.2)],ivory,.19)
        fin('Rudder',[(-3.94,.31),(-4.23,2.31),(-4.,2.31),(-3.62,.31)],shield,.206)
        fin('Safety stripe',[(-4.15,1.87),(-4.18,2.1),(-3.19,2.1),(-2.93,1.87)],orange,.211)
        fin('Fin cap',[(-4.2,2.19),(-4.22,2.33),(-3.43,2.33),(-3.29,2.19)],black,.215)
        box('Structural root',(-2.52,1.42*side,.20),(3.03,.45,.65),grey,.16)
        box('Sponson',(-2.47,1.42*side,.33),(2.84,.48,.49),white,.14)
        box('Cockpit frame',(2.3,side*.786,.785),(.07,.066,.55),ivory,.02,(side*.34,.34,0))
        box('Inspection band',(-.44,side*1.352,.30),(.2,.095,.55),orange,.013,(-side*.21,0,-side*.11))
        for i in range(3):
            roundel('RCS thrusters',(3.37+i*.12,side*(.733-.022*i),.016),.047,.055,black,'Y')
            roundel('RCS thrusters',(-3.48+i*.14,side*1.654,.36),.054,.044,black,'Y')
        empty('RCS_F_'+str(side),(3.4,side*.77,.04))
        empty('RCS_A_'+str(side),(-3.46,side*1.68,.38))
        empty('Navigation lights '+str(side),(-3.43,side*4.2,.18))
        if not low:
            for k in range(7):
                y=1.62+.29*k
                wing('Flap',[(-3.78,y),(-3.73,y+.257),(-3.5,y+.257),(-3.5,y)],-.039,.028,grey if k%3==0 else white,.006)
            for k in range(9):
                box('Radiator',(-3.46+.228*k,side*1.43,.587),(.163,.345,.037),titanium,.008)
            for k in range(6):
                x=-3.12+k*.35
                box('Gap',(x,side*1.92,.034),(.016,.8,.014),grey,.002,(side*.055,0,0))
            for k in range(5):
                box('Chevron',(-2.9+k*.19,side*2.16,.08),(.08,.44,.018),black,.005,(side*.055,0,.39*side))
            roundel('Hinomaru',(-2.82,side*3.04,.07),.22,.026,red,'Z')
            for k in range(4):
                box('Rib',(-3.14+.39*k,side*1.5,-.29),(.033,1.3,.028),titanium,.005)
    for s in (-1,1):
        for k in range(5):
            box('Fuselage seam',(-1.2+.36*k,s*(1.451-.041*k),.19),(.015,.01,.328),grey,.002,(-s*.12,0,0))
        box('Side hatch',(-.14,1.333*s,.16),(.42,.037,.29),grey,.032,(-.14*s,0,-.12*s))
        box('Inset',(-.14,1.352*s,.16),(.37,.016,.24),ivory,.024,(-.14*s,0,-.12*s))
    box('Avionics spine',(-1.73,0,1),(3.8,1.46,.24),shield,.11)
    for i in range(4):
        box('Service panel',(-3.14+i*.899,0,1.12),(.875,1.425,.105),white if i!=1 else ivory,.044)
        if not low:
            for s in [-1,1]:
                box('Hatch latch',(-3.45+i*.899,.57*s,1.179),(.135,.068,.025),titanium,.008)
    title('AOKI-01',(-1.28,0,1.207),.54,(0,0,0))
    for i in range(3):
        plate('Island ridge',[(-3.45+i*.186,-.2,1.188),(-3.28+i*.186,-.2,1.188),(-3.36+i*.186,.2,1.188)],.012,orange,.001)
    for i in range(11):
        x=-3.38+i*.6
        box('Ablative tile',(x,0,-.845+.009*i*i/3),(.574,1.25,.09),shield if i%2 else black,.015)
    box('Thrust frame',(-3.94,0,.08),(.35,2.94,1.66),shield,.17)
    for name,y,z in [('Left',.951,.05),('Center',0,.361),('Right',-.951,.05)]:
        label=name+' engine'
        for x,r,d,m in [(-4.09,.484,.25,titanium),(-4.28,.352,.28,black),(-4.39,.33,.16,grey)]:
            roundel(label,(x,y,z),r,d,m)
        # Revolve the nozzle wall back into the throat, leaving the exit open.
        segments=24 if low else 48
        rings=[(-4.38,.29),(-4.55,.37),(-4.87,.467),(-4.91,.47),(-4.91,.432),(-4.85,.423),(-4.51,.293),(-4.39,.224)]
        verts=[(x,y+r*cos(2*pi*i/segments),z+r*sin(2*pi*i/segments)) for x,r in rings for i in range(segments)]
        faces=[]
        for j in range(len(rings)):
            k=(j+1)%len(rings)
            for i in range(segments):
                a=(i+1)%segments
                faces.append((j*segments+i,j*segments+a,k*segments+a,k*segments+i))
        bell=hull(label,verts,faces,titanium,smooth=True)
        bell.data.materials.append(soot)
        for face in list(bell.data.polygons)[4*segments:]:face.material_index=1
        roundel(label,(-4.46,y,z),.26,.015,soot)
        empty('Exhaust_'+name,(-4.92,y,z))
        if not low:
            for i in range(6):
                roundel(label,(-4.48-.07*i,y,z),.354+.025*i,.023,shield)
            for i in range(16):
                a=i*pi/8
                roundel(label,(-4.25,y+.385*cos(a),z+.385*sin(a)),.034,.32,gold if i%3==0 else titanium)
    for name,p in [('Camera_Chase',(-19,0,5)),('Camera_Cockpit',(2,0,1.34)),('Beacon',(-2.96,0,1.23))]:empty(name,p)
    if not low:
        for s in (-1,1):
            roundel('Optics',(.12,.72*s,1.),.13,.43,titanium)
            roundel('Optics',(.345,.72*s,1.),.104,.025,glass)
def satellite(probe):
    roundel('Instrument bus',(0,0,0),.45,.85,gold,'Z')
    roundel('Heat shield',(0,0,-.39),.57,.27,shield,'Z',.42)
    roundel('Antenna',(0,0,.68),.09,.26,ivory,'Z',.57)
    roundel('Receiver',(0,0,.87),.037,.39,titanium,'Z')
    for s in (-1,1):
        box('Hinge',(0,.63*s,0),(.1,.82,.1),titanium)
        if not probe:
            box('Panel',(0,1.57*s,0),(.91,1.9,.06),grey)
            for i in range(6):
                for j in range(3):
                    box('Cell',(-.29+.29*j,(.82+.299*i)*s,.035),(.276,.275,.026),solar,.004)
        else:
            roundel('Analyzer',(.43,s*.13,.04),.085,.45,black)
def asteroid():
    random.seed(48)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2)
    o=bpy.context.object
    for v in o.data.vertices:
        v.co *= random.uniform(.8,1.12)
        v.co.x*=1.54;v.co.y+=.18*sin(v.co.x*3)
    finish(o,grey)
def export(name):
    # Collapse small hardware by subsystem to keep browser draw calls low.
    bpy.ops.object.select_all(action='DESELECT')
    parts={}
    for o in bpy.context.scene.objects:
        if o.type=='MESH':
            key=o.name.split('.')[0]
            if key not in ('Left engine','Right engine','Center engine','Cockpit','RCS thrusters'):key='Main body'
            parts.setdefault(key,[]).append(o)
    for group,objects in parts.items():
        for o in objects:o.select_set(True)
        bpy.context.view_layer.objects.active=objects[0]
        bpy.ops.object.convert(target='MESH')
        if len(objects)>1:bpy.ops.object.join()
        bpy.context.object.name=group
        bpy.ops.object.select_all(action='DESELECT')
    print(name,'triangles',sum(len(p.vertices)-2 for o in bpy.context.scene.objects if o.type=='MESH' for p in o.data.polygons))
    bpy.ops.export_scene.gltf(filepath=str(web/(name+'.glb')),export_format='GLB',export_yup=True,export_texcoords=False,export_animations=False)
for name in ['aoki-01','aoki-01-low','probe','satellite','asteroid']:
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete()
    low=name.endswith('low')
    if name.startswith('aoki'):shuttle()
    elif name=='asteroid':asteroid()
    else:satellite(name=='probe')
    bpy.ops.wm.save_as_mainfile(filepath=str(source/(name+'.blend')),compress=True)
    export(name)
