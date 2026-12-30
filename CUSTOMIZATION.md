# Customizing The Aoki System

## 1. Start the site locally

Install Node.js 24 with npm if needed. Open PowerShell in the folder containing package.json. On this PC the folder is `C:\Users\kakaroach\Documents\ChatGPT\Solar System`.

```powershell
npm ci
npm run dev
```

The first command installs the exact packages in package-lock.json. Run it again after changing machines or receiving a new lockfile. Open the local URL Vite prints. Keep the terminal open. Press Ctrl+C to stop the server.

If npm is unavailable but Node is on your PATH and dependencies are already installed, start the current checkout with `node node_modules/vite/bin/vite.js`.

## 2. Preview edits

Save a source file while the development server is running. Vite normally refreshes the page automatically. Test both the scene and Projects. Open another terminal in the same folder to run these checks.

```powershell
npm run typecheck
npm run build
npm run preview
```

Open the preview address to check the optimized site. Rebuild each time you want the preview to include fresh changes. Edit source files instead of dist, which is regenerated.

## 3. Add a planet

Each body points to one content record. Keep IDs short, unique and stable, using lowercase letters and hyphens. The examples below use fictional placeholders. Replace the examples with accurate descriptions before publishing.

First add this object inside the `experiences` array in `src/data/profile.ts`, before the closing bracket. Keep commas between objects.

```ts
{
  id: 'test-lab', title: 'Test Lab', section: 'Research',
  overview: 'A place for future laboratory projects.',
},
```

Then add this object inside `planets` in `src/data/celestialBodies.ts`.

```ts
{
  id: 'test-lab', contentId: 'test-lab', name: 'Test Lab',
  type: 'planet', parentId: 'ken', color: '#66aaff',
  radius: 0.52, orbitRadius: 9, orbitSpeed: 0.12,
  initialAngle: 78, axialTilt: 12, rotationSpeed: 2,
  hasRings: false, description: 'Explore laboratory projects.',
},
```

The short name appears in orbit. The longer title appears in the panel. The section determines where the record appears in the conventional portfolio. Keep parent planets before their moons. If the new orbit extends beyond the visible area, increase camera width and height in `src/config/scene.ts`. Check narrow screens too.

## 4. Add a moon

Start with a project record like the one in step 5. At the end of the `bodies` array in `src/data/celestialBodies.ts`, before `].filter`, insert the following line.

```ts
moon('test-fixture', 'test-lab', 25, 2.8, 'Test Fixture'),
```

The arguments are the project ID, parent planet ID, initial angle in degrees, spacing factor in parent radii, and optional short label. The helper scales spacing by 0.94 around rings and 0.84 elsewhere. Use an existing parent such as `'design'` if you skipped step 3. Adjust a single moon by spreading the helper result into an object. Use this line in place of the previous one.

```ts
{ ...moon('test-fixture', 'test-lab', 25, 2.8), color: '#ead7ba', orbitSpeed: 1.3 },
```

To temporarily remove a body from the scene, set `enabled: false`. When disabling a planet, also disable or reassign its moons. Portfolio entries are independent of scene visibility.

## 5. Add an engineering project

Append an object to `projects` in `src/data/projects.ts`. This creates a grid card and full page. Step 4 adds the matching moon.

```ts
{
  id: 'test-fixture', title: 'Test Fixture', section: 'Engineering Projects',
  tags: ['Mechanical Design', 'Robotics'],
  overview: 'A fixture concept for repeatable robot testing.',
  problem: 'How can the fixture locate a robot consistently?',
  related: ['climber'],
},
```

Open `/#/project/test-fixture` on your local site. Check the filters and the moon. Set `featured: true` to include it in the featured list. Available tags and optional fields are in `src/types.ts`. Leave out unknown facts. Add contributions, methods, results and lessons only when supported by your work. Each related ID must point to an existing content record.

## 6. Add an internship

Add this example to `experiences` in `src/data/profile.ts`. It appears under Professional Experience automatically. If you want a planet, repeat step 3 using `summer-placement` as both IDs and choose an unused angle.

```ts
{
  id: 'summer-placement', title: 'Example Organization',
  section: 'Professional Experience', position: 'Incoming Intern',
  status: 'Incoming', overview: 'Planned placement. Details to follow.',
},
```

Use the optional date field once confirmed. Keep planned and completed work distinct. Related projects can use the internship planet as their parent.

## 7. Change colors and sizes

Edit the planet in `src/data/celestialBodies.ts`. For example, set `color: '#44bbaa'`, `atmosphereColor: '#8affdf'`, `radius: 0.85`, or `hasRings: true`. The renderer shades the base color. The moon helper sizes moons relative to their parent. Check label and ring clearance after changes.

## 8. Adjust orbits and camera

`orbitRadius` uses scene units on a body object. `initialAngle`, `axialTilt` and `orbitalInclination` use degrees. Motion uses degrees per second. Set `orbitSpeed: 0` for a stationary orbit or use a negative number to reverse direction. `rotationSpeed` changes spin. In `src/config/scene.ts`, adjust camera response (higher is faster), framing, elevation, orbit opacity, sky density and lighting. Check the Reset camera control after each change.

## 9. Replace a sphere with a Blender model

1. In Blender, center the object, apply transforms and export a glTF 2.0 binary (.glb) with materials embedded. Start with a small model.
2. Put the export in `public/assets/models/fixture.glb`.
3. Add `modelPath: '/assets/models/fixture.glb'` to the planet object. For a moon, extend the helper result as shown below.

```ts
{ ...moon('test-fixture', 'test-lab', 25, 2.8), modelPath: '/assets/models/fixture.glb' },
```

The model is scaled to the configured radius. A failed model or texture load falls back to a procedural sphere. To keep a sphere and change only its surface, remove modelPath and set `texturePath: '/assets/textures/fixture.jpg'` after adding that file. Model paths take priority over textures. Keep exact filename case on GitHub. A .gltf export also needs all referenced buffers and textures together.

## 10. Add project media

Copy files to their matching folders under public first. In the project record in `src/data/projects.ts`, add only the fields that point to real files. Asset URLs start with a slash and omit public. The first image becomes the grid thumbnail.

```ts
images: [
  { src: '/assets/images/fixture.webp', alt: 'Fixture locating pins on the base plate' },
],
video: '/assets/videos/fixture.mp4',
model: '/assets/models/fixture.glb',
documents: [
  { title: 'Design notes', url: '/assets/documents/fixture.pdf' },
],
```

Use a browser-friendly MP4 and include captions in the video when needed. Add a full repository URL with the optional github field. The interactive viewer in `src/components/media/Viewer.tsx` supports model inspection and optional annotations. A download link is also available. This is separate from the scene model in step 9.

## 11. Update the resume and contact information

Save your PDF as `public/resume/Ken-Aoki.pdf`. In `src/data/profile.ts`, change the empty resume value to `'/resume/Ken-Aoki.pdf'`. Enter your preferred email address and full LinkedIn URL in email and linkedin. Until then the site shows placeholders. Check the download and email link in the portfolio.

## 12. Change the theme

Edit `src/styles/theme.css`. For example, change `--accent` to `#de733f`. The body and display variables select the fonts, which are bundled in `src/main.tsx`. Layout and breakpoints are in `src/styles/global.css`. The background sky color is separate in `src/config/scene.ts`. Preview at phone and desktop widths. Keep text readable against the sky and test keyboard focus.

## 13. Publish updates to GitHub Pages

This is a user site. Keep Vite's base set to `/` for kenaoki314.github.io. Hash links let visitors refresh a case study without a server rewrite.

1. Review the content and run the checks in step 2. Open the preview and refresh a case study.
2. In the repository on GitHub open **Settings → Pages**. Under **Build and deployment**, choose **GitHub Actions** as the source. The [GitHub Pages workflow guide](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) explains the build and deploy jobs.
3. When ready to publish, review `git status` and stage only intended files. Review `git diff --cached`, commit the changes, then push or merge them to main. This triggers `.github/workflows/pages.yml`. A manual run on main is also possible from Actions once the workflow is on GitHub.
4. Check **Actions → Deploy The Aoki System**. After both jobs pass, open the deployment URL, test mobile navigation and refresh a link like `https://kenaoki314.github.io/#/project/plate`.

The workflow installs from the lockfile, checks types, builds and uploads dist. Do not commit dist or node_modules. If deployment fails, open the failing step's log before trying again.


## 14. Tune V2 flight and accessibility

- Choose **Explore system** for the map, **Guided tour** for automatic visits or **View projects** to skip animation. Click the shuttle to open the objectives timeline. Its data lives in `src/data/missionObjectives.ts`.
- Open the sliders button in the lower right. Choose the camera, quality, transfer speed and orbit speed. Toggle instant travel, cinematic camera, orbit lines and labels. Use the home icon for the full map. Use Destinations during a transfer to change course. Esc dismisses settings, exits manual flight or goes back a page. The eye reveals a hidden interface.
- Auto quality measures frame intervals. Low, medium and high set maximum pixel density, noise detail and sphere resolution in `src/config/flight.ts`. Low uses the lighter vehicle outside the cover. The mobile default starts low. The shaders and generated noise avoid large image downloads.
- Sound starts muted. Use the speaker button to enable the cabin hum, engine vibration and interface clicks. The gain values are in `src/config/flight.ts`. Leaving the scene mutes feedback.
- See [Flight controller](FLIGHT.md) for timings, steering, thrust, manual controls, cameras, moving targets, collision handling and limitations. See [Blender generation](tools/blender/README.md) for regenerating or replacing GLBs.
- The `terrain` setting selects `venus`, `lava`, `iron`, `ocean`, `gas`, or `ice`. Use `satellite: '/assets/models/probe.glb'` for a clickable satellite linked to the first moon. Keep the star and the idleBody configured in flight.ts enabled. The ocean planet hosts the opening composition. Test both the cover and system after moving it.
- Lighting and framing start in `src/config/scene.ts`. The procedural GLSL is in `src/components/scene/surface.ts`. CameraDirector logic lives in `src/components/scene/CameraController.tsx`. UI colors, spacing and typography are in `src/styles/theme.css`.
- Case studies support cad, simulation, manufacturing and validation as optional text fields. Add an actual GLB with model and provide optional annotations in local model coordinates. For example, to try the shipped shuttle in a development-only draft, add these fields and remove them before publishing unrelated project work.

```ts
model: '/assets/models/aoki-01.glb',
annotations: [
  { label: 'Cockpit', position: [2, 1.3, 0] },
  { label: 'Propulsion', position: [-4.8, 0, 0] },
],
```

Drag to orbit, use the wheel to zoom and right-drag to pan. Annotations start hidden. Use Reset model view to recover the original framing. The fullscreen button appears when supported. Unverified media should stay blank. Automatically generated line art is decorative.


## 15. Configure engineering experiences

See [ENGINEERING_ASSETS.md](ENGINEERING_ASSETS.md) for the export, approval and registration workflow. This applies to every public file mentioned above, including the resume and replacement models. Add each approved relative path to tools/public-files.mjs. Verify it in npm run preview after npm run build.

The registry in src/engineering/data/registry.ts connects entry IDs to interactive modes, optional stations and chronological stages. A direct link ends in /interactive, /interactive/operate or /development after the case ID. Only expose stages supported by the project record. In the robot workspace choose Inspect to browse components or Operate to drive. Hold W or S to travel, A or D to steer and Q or E to move the flippers. Choose Both, Left or Right to select the flippers. F toggles capture, Space stops and R resets. The guided run starts from the beginning. Touch controls have the same functions.

Hide the interface and use the camera icon to save a PNG of the system. Resume motion or pause it independently of camera orbit. Motion preferences in the browser select instant transfers.


## 16. Distinguish project evidence from demos

Use src/data/projectFigures.ts for approved photographs, CAD views and exported plots. Reference the group with the figures field of the project record and add each path to tools/public-files.mjs. The first figure becomes the portfolio thumbnail and panel preview. Set contain to true for diagrams or portrait images that need to fit completely. The full gallery always preserves the complete figure. Keep captions explicit about predictions, measurements and team ownership.

The Demo tab retains its /interactive URL. The reconstruction is separate from the supplied photographs and CAD figures. Replace the scene only when the actual approved model or data and interaction goals are available. Update the disclosure in ProjectModes.tsx at that time. The numbers on the overview come from the project record, independently of any demo.
