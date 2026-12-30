# Regenerating the fleet

The generator was run with Blender 4.5.3 LTS. No extensions, downloads, fonts outside Blender or input meshes are required. Run from the project root.

```powershell
blender --background --factory-startup --python-exit-code 1 --python tools/blender/generate.py
```

If Blender is outside PATH, replace blender with the PowerShell call operator and the quoted full path to blender.exe. Run in a fresh background process. The script clears its current Blender scene and replaces the named generated files. Save independent edits under new names first.

| Name | Browser triangles | Purpose |
| --- | ---: | --- |
| aoki-01 | 46,308 | Main shuttle |
| aoki-01-low | 11,800 | Lower detail shuttle |
| probe | 1,312 | Gold instrument probe |
| satellite | 8,144 | Research satellite |
| asteroid | 80 | Instanced belt mesh |

The procedural loft, swept plates, cut lines, bevels, cockpit shading, panel hardware, nozzle walls, decals and materials remain editable as separate objects in art/blender. Browser export applies modifiers, groups static hardware by subsystem and preserves empties. The declaration on the hull uses Blender's built-in vector type. The small island ridges and sun discs are decorative marks. No mission insignia or real hardware design is reproduced.

## Replacing a model

Export glTF binary with Y up, applied scale, centered at the vehicle origin. The shuttle is ten local units long. Blender +X is the nose, +Z is dorsal and the glTF conversion gives +Y dorsal. The application scales the model to the length configured in src/config/flight.ts. Set model and proxy there to change the two files. For satellites change satellite on a planet in src/data/celestialBodies.ts.

The main model names its Main body, Cockpit, Left engine, Center engine, Right engine, RCS thrusters, exhaust empties, fore/aft jets, navigation lights, Beacon, Camera_Chase and Camera_Cockpit. The live effects assume the exported local coordinates. If moving the mounts, adjust src/spacecraft/EngineEffects.tsx as well. Navigation stays independent of the mesh. The scene loads the shuttle progressively. If the selected shuttle GLB fails to load, it tries the other detail level. A procedural proxy appears if both files fail. Project models instead use the separate viewer under src/components/media.

Only public/assets/models is deployed. Blender files live outside public. These models use solids and PBR parameters without image textures. No external decoder or texture service is needed.


## V3 scripts

In the same background command, substitute generate_stair_robot.py or generate_extras.py to rebuild the tracked assembly or the station, suit, disc and shuttlecock. Both import parts.py. Back up hand-edited files before regeneration. The browser exports preserve separate transform nodes for movable components. See [the asset workflow](../../ENGINEERING_ASSETS.md) for a non-overwriting CAD converter and the approved public file list.
