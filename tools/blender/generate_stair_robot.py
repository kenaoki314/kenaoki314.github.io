"""An illustrative assembly, in arbitrary display units. +X is forward."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from parts import *
clear()
al=mat('Satin alloy','bdc7ce',.62,.33)
steel=mat('Shaft steel','81929f',.72,.31)
dark=mat('Graphite','343b40',.33)
rubber=mat('Belt','1c2026',0,.84)
grip=mat('Cleat','36393d',.01,.71)
accent=mat('Vermilion','ee5722',.14)
gold=mat('Drive','cf9652',.55)
ch=group('Chassis')
shaft=group('MainShaft',(1.48,0,0))
drive=group('Drive')
bearing=group('Bearings')
bolts=group('Hardware')
cyl(shaft,steel,(0,0,0),.098,3.46,'y')
cyl(ch,steel,(-1.48,0,0),.088,3.05,'y')
box(ch,dark,(0,0,-.135),(3.12,1.84,.16))
box(ch,al,(0,0,.32),(3.18,1.85,.085))
for x in [-1.34,-1.14,.5,.7,.9,1.1]:
    box(ch,dark,(x,0,.363),(.089,1.12,.009),.004)
box(ch,dark,(-.32,0,.421),(1.16,1.29,.165),.065)
box(ch,accent,(-.32,0,.49),(1,1.15,.058))
for x in range(6):box(ch,dark,(-.64+x*.13,0,.52),(.052,.74,.01),0)
for i in [-1,1]:
    y=i*.91
    box(ch,al,(0,y,.045),(3.44,.075,.53))
    for x in [-1.48,1.48]:
        box(bearing,dark,(x,y,0),(.39,.19,.41),.05)
        cyl(bearing,al,(x,y,0),.16,.23,'y')
        cyl(bearing,steel,(x,y,0),.117,.26,'y')
    for x in [-1.43,-1.12,-.7,0,.7,1.12,1.43]:
        cyl(bolts,steel,(x,i*.81,.38),.053,.041,n=6,b=0)
    cyl(drive,steel,(-1,i*.49,.1),.17,.62,'y')
    cyl(drive,dark,(-1,i*.49,.1),.178,.34,'y')
    box(drive,accent,(-1,i*.784,.09),(.43,.115,.43))
    # Exposed reduction, two sprockets and chain links on each side.
    for x in [-1.0,1.48]:
        s=group('Gear',(x,i*.685,.0),drive)
        cyl(s,gold,(0,0,0),.226,.085,'y')
        cyl(s,steel,(0,0,0),.11,.14,'y')
        for j in range(14):
            a=2*pi*j/14
            box(s,gold,(.233*cos(a),0,.233*sin(a)),(.047,.09,.05),0,(0,-a,0))
    for z in [-.247,.247]:
        for j in range(25):
            box(drive,dark,(-.96+j*.1,i*.685,z),(.092,.11,.051),.005)
    side='L' if i==1 else 'R'
    track=group('Track'+side,(0,i*1.21,0))
    for z in [-.46,.46]:
        box(track,rubber,(0,0,z),(2.96,.453,.076))
    for j in range(2):
        for k in range(17):
            a=(k-8)*pi/16 + j*pi
            box(track,rubber,((1-2*j)*1.48+.46*cos(a),0,.46*sin(a)),(.08,.453,.096),0,(0,-a,0))
    for j in range(48):
        g=group('Tread'+side+str(j),parent=track)
        u=j*(5.92+pi)/48
        if u<2.96:x,z,a=u-1.48,.5,0
        elif u<2.96+pi/2:
            a=(u-2.96)*2
            x,z=1.48+.5*sin(a),.5*cos(a)
        elif u<5.92+pi/2:x,z,a=1.48-(u-2.96-pi/2),-.5,pi
        else:
            a=pi+(u-5.92-pi/2)*2
            x,z=-1.48+.5*sin(a),.5*cos(a)
        g.location=(x,0,z)
        g.rotation_euler.y=a
        box(g,grip,(0,0,0),(.118,.478,.079),.012)
    for j,x in enumerate([-1.48,-.74,0,.74,1.48]):
        r=.417 if j in [0,4] else .325
        wheel=group('Wheel'+side+str(j),(x,0,r-.417),track)
        cyl(wheel,dark,(0,0,0),r,.384,'y',32)
        cyl(wheel,al,(0,i*.19,0),r*.83,.032,'y',32)
        cyl(wheel,steel,(0,i*.215,0),r*.65,.022,'y')
        for k in range(8):
            a=pi*k/4
            cyl(wheel,dark,(r*.5*cos(a),i*.23,r*.5*sin(a)),r*.111,.012,'y',10,0)
        cyl(wheel,accent if j in [0,4] else dark,(0,i*.232,0),.125,.066,'y')
        cyl(wheel,al,(0,i*.27,0),.072,.043,'y',6)
    box(track,steel,(0,i*.285,-.12),(2.88,.044,.127))
    box(track,accent,(-1.14,i*.31,-.12),(.49,.05,.17))
    cyl(track,al,(-1.09,i*.32,-.12),.038,.66,'x',12)
    f=group('Flipper'+side,(1.48,i*1.68,0))
    box(f,accent,(.71,0,0),(1.63,.19,.32),.066)
    box(f,dark,(.72,i*.101,0),(1.16,.018,.111))
    for x in [0,1.44]:
        w=group('Roller',(x,0,0),f)
        cyl(w,rubber,(0,0,0),.255,.258,'y',32)
        cyl(w,steel,(0,i*.13,0),.2,.03,'y')
        cyl(w,accent,(0,i*.157,0),.129,.036,'y')
        cyl(w,al,(0,i*.18,0),.07,.051,'y',6)
        for k in range(8):
            a=k*pi/4
            cyl(w,grip,(.155*cos(a),i*.152,.155*sin(a)),.024,.02,'y',8,0)
    for z in [-.236,.236]:
        box(f,rubber,(.72,0,z),(1.44,.265,.051))
        for j in range(9):box(f,grip,(.11+j*.151,0,z*1.1),(.07,.27,.044),.004)
    f.rotation_euler.y=-.23

cap=group('Capture',(1.76,0,.4))
box(cap,steel,(0,0,0),(.54,1.58,.099))
cyl(cap,dark,(-.28,0,.187),.168,.34)
cyl(cap,steel,(-.28,0,.24),.174,.14)
pin=group('Pinion',(0,0,.104),cap)
cyl(pin,gold,(0,0,0),.128,.09)
for k in range(12):
    a=k*pi/6
    box(pin,gold,(.137*cos(a),.137*sin(a),0),(.045,.04,.087),0,(0,0,a))
for i in [-1,1]:
    g=group('JawL' if i==1 else 'JawR',(0,i*.5,.104),cap)
    box(g,accent,(i*.176,-i*.51,0),(.068,1.1,.09))
    for j in range(17):box(g,accent,(i*.137,-i*j*.065,0),(.041,.031,.083),0)
    box(g,al,(.41,0,0),(1.22,.105,.163))
    box(g,accent,(.941,0,-.31),(.397,.158,.77),.05)
    box(g,rubber,(.941,-i*.11,-.443),(.38,.087,.396),.037)
    for x in [.25,.91]:cyl(g,steel,(x,0,.088),.042,.038,n=6)
export('stair-robot')
