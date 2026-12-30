"""Run in Blender 4.5 background mode. See ENGINEERING_ASSETS.md."""
from pathlib import Path
import sys
import bpy

args=sys.argv[sys.argv.index('--')+1:]
source,dest=map(lambda p:Path(p).resolve(),args[:2])
if dest.exists() or dest.suffix.lower()!='.glb':
    raise ValueError('Choose a new .glb destination')
bpy.ops.wm.read_factory_settings(use_empty=True)
ext=source.suffix.lower()
if ext in ['.gltf','.glb']:
    bpy.ops.import_scene.gltf(filepath=str(source))
elif ext=='.stl':
    bpy.ops.wm.stl_import(filepath=str(source))
elif ext=='.obj':
    bpy.ops.wm.obj_import(filepath=str(source))
else:
    raise ValueError('Expected OBJ, STL, glTF or GLB')
ratio=float(args[2]) if len(args)>2 else 1
if not 0<ratio<=1:
    raise ValueError('Use a reduction ratio above zero and at most one')
for obj in bpy.context.scene.objects:
    if obj.type!='MESH':continue
    print(obj.name, len(obj.data.polygons), 'faces')
    if ratio<1 and len(obj.data.polygons)>1500:
        mod=obj.modifiers.new('Web copy','DECIMATE')
        mod.ratio=ratio
dest.parent.mkdir(exist_ok=True,parents=True)
bpy.ops.export_scene.gltf(filepath=str(dest),export_format='GLB',export_apply=True,export_yup=True,export_extras=False)
