# Engineering assets

## Publication checklist

Keep raw exports and private working files outside public and src. The local Vite development server can serve everything under public. Review permissions, third-party rights, identifying details, backgrounds, internal drawings, metadata, dimensions, supplier information and restrictions before copying anything there. Never transfer an unapproved dataset into a source module.

Use public/assets/projects/<slug>/ with models, images, videos, data and documents subdirectories. List every cleared file, including nested frame images and buffers, in tools/public-files.mjs relative to public. Run npm run build. Vite's automatic public directory copy is disabled. The build copies only the listed static assets alongside the bundled application. A missing listed file fails the build. Use npm run preview to check the actual output. Direct vite build alone skips this copy step. Check dist before publishing. Approval is manual. The list cannot detect sensitive changes inside an existing file.

Use Verified for approved original evidence and Illustrative for cleared reconstructions. Placeholder and Pending approval items must stay out of the public directory and allowlist. The registry's publicPath helper also requires approved to be true. The demo assets generated for this request are illustrative. Changing a status in code cannot grant release permission.

## From Onshape to Blender

1. Work on a cleared copy. Select the intended assembly configuration and suppress private components. In the assembly tab's context menu choose Export. Prefer GLB or glTF with separate instances. Use a moderate tessellation setting and check part names. See [Onshape export options](https://cad.onshape.com/help/Content/File/exporting_files.htm).
2. Keep any glTF buffers and images together. OBJ can preserve named objects. STL contains a triangle surface with no reliable unit or joint information. Export separate solids if you need a hierarchy. Convert CAD formats such as STEP in a CAD application before this stage.
3. In Blender 4.5 import the file and check orientation, handedness and scale against a known dimension. The display uses Y up and +X forward after export. Blender uses Z up. A point (x, y, z) becomes (x, z, −y). The reconstruction has no physical scale.
4. Preserve the named mesh groups. Put the cursor at each shaft center and set the origin to the cursor, or add a named empty there and parent the rigid components with Keep Transform. Apply scale before rigging. Check local rotation axes, motion stops and travel limits. Inspect normal direction and clearances. Join only fixed details inside a single moving group.
5. Save the editable .blend outside public. Export glTF binary with Y up, applied modifiers, embedded PBR materials and no cameras, private metadata or auxiliary objects. Check the result in the local viewer. Reduce high-density static details first. Prefer compressed WebP illustrations, small textures and a lower-detail orbital proxy.

The offline converter imports GLB, glTF, OBJ and STL and writes a new GLB. It preserves imported objects and accepts an optional mesh reduction ratio. Run from the repository root in a fresh Blender process.

```powershell
blender --background --factory-startup --python-exit-code 1 --python tools/blender/convert_assembly.py -- "D:\Reviewed\assembly.gltf" "D:\Reviewed\assembly-web.glb" 0.8
```

Check reduced parts against the originals. Rebuild the illustrative tracked model with tools/blender/generate_stair_robot.py or the secondary art with tools/blender/generate_extras.py using the command in tools/blender/README.md with the script filename substituted. Preserve edits under other filenames before regenerating.

## Assembly configuration

Edit src/engineering/data/registry.ts. Set source to an approved asset. Replace the robot GLB path with a new versioned filename when approved CAD arrives. Each part lists unique top-level object names, an offset vector in its parent frame, a function note and optional material, process, housing, annotation and joint settings. Annotations use assembly coordinates. The explode amount multiplies the offset without changing orientation. The inspection camera frames the bounds of the selected part. Set scale to fit a different model. A single STL imported directly by the viewer is named Solid. For a custom OBJ use named objects. Author pivots in the GLB. Joint metadata documents axis, pivot and limits for adapters.

The separate operating adapter in src/engineering/simulations/Operate.tsx expects the generated display coordinates, MainShaft, FlipperL/R, WheelL0…4 and WheelR0…4, Roller and Gear groups, TreadL0…47 and TreadR0…47, JawL/R and Pinion. Preserve the rig and display proportions for a drop-in swap. For different geometry, adjust the adapter, contact profile, jaw spacing and travel in course.ts. Omit operation when only inspection is compatible. The stair motion uses an envelope over stair edges and guided steering. There is no force, traction, shell stress or battery model. It cannot validate a race time.

## Research exports

Start with domain-owner clearance. Use a local reviewed CSV with three columns. The first two headers must include the physical units, such as Gap (mm) and Force (N). The third column names a series, such as Experimental, COMSOL or Lumped reluctance. Use finite decimal numbers, sorted x values, comma separators and no quoting, embedded commas or thousands separators. Put one sample per row. The demonstrator's gap control spans 0–10 mm. Change the slider range to the approved sample range when needed.

Add the file to the allowlist and the project's datasets array in the registry. Each dataset uses a root-relative src, classification Verified and approved true. Multiple files should have consistent axes. JSON is also supported. See the Data type in src/engineering/dataLoader.ts.

- series is an array of records with name and points. Each point is an [x, y] pair. Set x and y axis titles including units. For orbit playback include positions as one [x, y, z] triple per sample in the same order, normalized to a globe radius of 1.45 display units. Include a ground image path if available. For topology history use the iteration index as x.
- frames is an ordered array. Every frame specifies variable, image, caption and units. Include min, max and colors matching the actual legend. Optional mesh points to the corresponding mesh overlay export. Include every image in the allowlist. Keep the same crop, scale and units when comparing two frames.
- Export time steps as numbered images from the approved postprocessor. Use the same variable name per sequence. Supply temperature, pressure, speed, Mach, streamline, surface and section views as appropriate. The app plays exports and does no CFD solving. MATLAB iterations use the same format with Geometry, Temperature and Fluid flow sequences. Until approved exports exist, generic drawings communicate only the interaction.
- For a continuous animation or competition film use an approved MP4 with captions or a transcript. Add the path as video on the project. For a development stage set media to the approved asset record, set video true and supply a caption. For still photos omit video. Put technical PDFs in documents and link them from the case study.

## Add an experience

Create the Entry in src/data/projects.ts. Use its stable ID for the matching moon in src/data/celestialBodies.ts and as the key of registry. A planet can link to several projects. See CUSTOMIZATION.md. Add the experience type, approved sources and an optional timeline. A station name adds a shortcut around the parent planet. Omit a timeline when no development history is known. Existing types reuse the same modes. For a new rendering technique add a lazy import and route branch in ProjectModes.tsx. Keep heavy code out of the portfolio path. Verify the direct hash, keyboard, touch, reduced motion, fallback, back navigation and a clean production preview.

The Venus lesson uses [NASA's public Venus facts](https://science.nasa.gov/venus/venus-facts/). All visuals are independently generated. The incoming placement remains separate from the educational material.


## Source material integrated in V3

Ken’s supplied engineering portfolio contains still images and summary findings. The gallery preserves these as stills. Page 4 covers ME 213, pages 5–6 CAMUI, page 7 the test facility, pages 8–9 independent work, pages 10–12 IIR and MIR, and page 14 student aerospace projects. Page 13 describes a manuscript in preparation. Its plot and the third-party reference figures on page 8 are excluded. The full PDF is outside the website.

For future interaction, obtain the actual tracked assembly, mechanism motion limits and course footage. For the wheel study, obtain the wheel CAD and matching tensile and FEA results. The switchable magnet is a separate experiment. For CAMUI, obtain the field sequence and consistent legend settings. For Neutron 2, obtain time-tagged orbital paths. Do not infer samples or dimensions by tracing a screenshot.
