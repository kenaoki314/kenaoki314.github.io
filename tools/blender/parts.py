"""Small local modeling vocabulary. Coordinates are Blender Z up."""
from pathlib import Path
import bpy, math
from math import pi, sin, cos
from mathutils import Vector
root = Path.cwd()
def clear():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def mat(name, color, metal=0, rough=.45, emission=0):
    m=bpy.data.materials.new(name)
    m.diffuse_color=tuple((v/255)**2.2 for v in bytes.fromhex(color))+(1,)
    m.use_nodes=True
    b=m.node_tree.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value=m.diffuse_color
    b.inputs['Roughness'].default_value=rough
    b.inputs['Metallic'].default_value=metal
    if emission:
        b.inputs['Emission Color'].default_value=m.diffuse_color
        b.inputs['Emission Strength'].default_value=emission
    return m

def group(name, p=(0,0,0), parent=None):
    o=bpy.data.objects.new(name,None)
    bpy.context.collection.objects.link(o)
    o.parent=parent
    o.location=p
    return o
def finish(parent,m,bevel=0):
    o=bpy.context.object
    o.name=parent.name+' '+m.name
    o.parent=parent
    o.data.materials.append(m)
    if bevel:
        mod=o.modifiers.new('Edge','BEVEL')
        mod.width=bevel
        mod.segments=2
        mod.harden_normals=True
    return o
def box(g,m,p,d,b=.015,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=p)
    o=bpy.context.object
    o.dimensions=d
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.rotation_euler=rot
    return finish(g,m,b)
def cyl(g,m,p,r,h,axis='z',n=24,b=.008):
    bpy.ops.mesh.primitive_cylinder_add(vertices=n,radius=r,depth=h,location=p,rotation={'z':(0,0,0),'y':(pi/2,0,0),'x':(0,pi/2,0)}[axis])
    return finish(g,m,b)
def orb(g,m,p,d):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=14,location=p)
    o=finish(g,m)
    o.scale=d
    for f in o.data.polygons:f.use_smooth=True
    return o
def beam(g,m,a,b,r):
    v=Vector(b)-Vector(a)
    o=cyl(g,m,Vector(a)+v/2,r,v.length,n=8,b=0)
    o.rotation_euler=v.to_track_quat('Z','Y').to_euler()
    return o
def export(name):
    path=root/'art'/'blender'/(name+'.blend')
    bpy.ops.wm.save_as_mainfile(filepath=str(path))
    # Bake small static details together per joint for the web copy only.
    bpy.ops.object.select_all(action='DESELECT')
    bpy.ops.object.select_by_type(type='MESH')
    bpy.ops.object.convert(target='MESH')
    for g in [obj for obj in bpy.context.scene.objects if obj.type=='EMPTY']:
        parts=[o for o in g.children if o.type=='MESH']
        if len(parts)<2:continue
        bpy.ops.object.select_all(action='DESELECT')
        for o in parts:o.select_set(True)
        bpy.context.view_layer.objects.active=parts[0]
        bpy.ops.object.join()
    bpy.ops.export_scene.gltf(filepath=str(root/'public/assets/models'/(name+'.glb')),export_format='GLB',export_yup=True,export_apply=True)
