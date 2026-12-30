"""Original station, small orbital objects and a suited figure."""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).parent))
from parts import *
def palette():
    global white,grey,dark,gold,blue,red,light
    white=mat('Ceramic','edece4',.12)
    grey=mat('Satin','84919e',.57)
    dark=mat('Carbon','282932',.33)
    gold=mat('Gold','e8af52',.68,.25)
    blue=mat('Photovoltaic','21417f',.36)
    red=mat('Scarlet','db451a')
    light=mat('Beacon','a5f6ff',emission=4)

clear()
palette()
g=group('Habitat')
cyl(g,white,(0,0,0),.54,2.8,'y',32,.1)
for y in [-1.36,-.8,.8,1.36]:
    cyl(g,grey,(0,y,0),.565,.12,'y')
for y in [-1,1]:
    p=group('Dock',(0,y*1.49,0))
    for j,m in enumerate([gold,grey,dark]):
        cyl(p,m,(0,j*.08*y,0),.46-.08*j,.12,'y')
    for i in range(8):
        a=i*pi/4
        cyl(p,light,(.37*cos(a),y*.16,.37*sin(a)),.026,.04,'y',8)
    t=group('Truss',(0,0,0))
    for z in [-.13,.13]:beam(t,grey,(0,0,z),(3*y,0,z),.04)
    for j in range(10):
        z=.13*(-1)**j
        beam(t,white,(.3*j*y,0,z),(.3*(j+1)*y,0,-z),.025)
    m=group('Research',(1.35*y,0,0))
    cyl(m,white,(0,0,0),.37,1.65,'y',24,.11)
    for k in [-1,1]:
        cyl(m,gold,(0,k*.65,0),.385,.07,'y')
        cyl(m,grey,(0,k*.83,0),.26,.09,'y')
        cyl(m,blue,(0,k*.89,0),.18,.05,'y')
    panel=group('Array',(2.99*y,0,0))
    box(panel,grey,(0,0,0),(1.57,4.22,.065))
    for col in range(4):
        for row in range(10):
            box(panel,blue,((col-1.5)*.38,(row-4.5)*.414,0),(.359,.39,.085),0)
    panel.rotation_euler.x=.42
    orb(panel,light,(.79*y,2.1,0),(.08,)*3)
    for i in range(6):
        box(g,white,(y*.86,(i-2.5)*.25,-.51),(.95,.229,.06))
    beam(g,grey,(y*.18,0,.43),(y*.72,0,1.22),.03)
    orb(g,light,(y*.72,0,1.22),(.048,)*3)
export('station')
clear()
palette()
g=group('Record')
cyl(g,gold,(0,0,0),1,.052,n=64)
for i in range(18):
    bpy.ops.mesh.primitive_torus_add(major_segments=64,minor_segments=4,major_radius=.36+i*.035,minor_radius=.005,location=(0,0,.026))
    finish(g,grey)
cyl(g,dark,(0,0,0),.303,.063)
cyl(g,gold,(0,0,0),.072,.072)
export('disc')
clear()
palette()
g=group('Skirt')
orb(g,white,(0,0,-.33),(.19,.19,.21))
cyl(g,dark,(0,0,-.235),.19,.074)
for i in range(16):
    a=i*pi/8
    beam(g,white,(.14*cos(a),.14*sin(a),-.2),(.454*cos(a),.454*sin(a),.7),.009)
    o=orb(g,white,(.38*cos(a),.38*sin(a),.51),(.018,.09,.23))
    o.rotation_euler=(.12,.33,a)
for z in [.03,.15]:
    bpy.ops.mesh.primitive_torus_add(major_radius=.21+z*.35,minor_radius=.012,location=(0,0,z),minor_segments=6,major_segments=32)
    finish(g,white)
export('shuttlecock')
clear()
palette()
g=group('Pressure suit')
box(g,white,(0,0,1.117),(.61,.43,.72),.151)
box(g,grey,(0,0,.913),(.62,.47,.115),.05)
cyl(g,dark,(0,0,1.47),.25,.084)
cyl(g,grey,(0,0,1.51),.258,.054)
orb(g,white,(0,0,1.728),(.297,.29,.304))
orb(g,dark,(0,.132,1.726),(.279,.199,.24))
orb(g,gold,(0,.16,1.736),(.262,.182,.211))
box(g,grey,(0,.236,1.24),(.379,.16,.281),.046)
pack=group('Life support')
box(pack,grey,(0,-.284,1.267),(.56,.34,.78),.068)
box(pack,white,(0,-.309,1.286),(.535,.338,.737),.056)
box(pack,dark,(0,-.482,1.44),(.36,.017,.119),.005)
bpy.ops.object.text_add(location=(0,-.494,1.443),rotation=(pi/2,0,0))
o=bpy.context.object
o.data.body='A O K I'
o.data.align_x='CENTER'
o.data.align_y='CENTER'
o.data.size=.078
o.data.extrude=.001
bpy.ops.object.convert(target='MESH')
finish(pack,white)
for j in range(7):
    box(pack,grey,(0,-.479,1+j*.026),(.31,.013,.012),0)
beam(pack,grey,(.205,-.37,1.6),(.205,-.37,1.963),.009)
for i in [-1,1]:
    leg=group('Leg',(.182*i,0,0))
    orb(leg,white,(0,0,.686),(.151,.166,.306))
    orb(leg,white,(0,0,.344),(.145,.165,.247))
    for h,m in [(.45,dark),(.48,grey),(.515,white),(.614,red),(.65,red),(.224,grey)]:
        cyl(leg,m,(0,0,h),.151,.037)
    box(leg,grey,(0,.063,.123),(.296,.426,.201),.067)
    box(leg,dark,(0,.068,.039),(.31,.45,.078),.025)
    arm=group('Arm',(i*.352,0,1.317))
    arm.rotation_euler.y=-i*.134
    orb(arm,white,(0,0,-.088),(.146,.154,.246))
    for h,m in [(.035,red),(.084,grey),(.221,grey),(.26,dark),(.302,grey),(.513,dark)]:
        cyl(arm,m,(0,0,-h),.133 if h<.3 else .112,.04)
    orb(arm,white,(0,0,-.395),(.117,.124,.179))
    orb(arm,white,(0,.029,-.604),(.103,.108,.149))
    orb(arm,grey,(0,.115,-.586),(.044,.061,.076))
    box(pack,red,(i*.219,-.481,1.42),(.029,.014,.34))
    cyl(g,grey,(i*.27,0,1.71),.091,.079,'x')
export('suit')
