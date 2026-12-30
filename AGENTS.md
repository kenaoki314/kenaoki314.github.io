# Maintaining The Aoki System

- Inspect Git status and the relevant data and components before editing. Preserve unrelated work. Do not push or publish without the owner's approval. A push to main can deploy Pages.
- Keep the site static and compatible with the root of kenaoki314.github.io. Use hash routes, bundled dependencies and local assets. Avoid backend requirements and new dependencies without a clear need.
- Keep content in src/data. Use unique, stable IDs. Maintain parent relationships and share Entry records through Details across both portfolio views. Do not put planet names, factual project copy or project-specific switches in rendering code.
- Treat NASA Goddard as an incoming Spring 2027 internship unless Ken supplies an update. Do not infer results, awards, qualifications, dates, contact details or technical contributions.
- Maintain the near-black palette, warm ivory text, burnt orange accents and muted gold details, readable typography and restrained motion. Put visual variables in src/styles/theme.css and scene settings in src/config/scene.ts. Keep geometry lightweight. Preserve procedural fallbacks.
- Preserve drag versus click handling, camera tracking, pause, reset, labels, Back, Escape, keyboard access, touch navigation, reduced motion and the conventional WebGL fallback.
- Use Node 24 and npm ci. Run npm test, npm run typecheck and npm run build. Test changes with npm run dev in a browser at desktop and mobile widths. Check console errors, project links after refresh, panel scrolling and filters. Verify no missing assets.
- Keep CUSTOMIZATION.md current when changing the editing workflow or data schema. Do not commit dist, node_modules or local test captures.


- Read FLIGHT.md and tools/blender/README.md before changing motion or models. Keep the trajectory planner, attitude, camera and presentation independent. Verify against a recorded transfer with visible acceleration, a dark coast, retrograde rotation, braking and arrival.
- Keep all orbital bodies data-driven. Keep artwork in art/blender out of the web bundle. Do not regenerate over hand-edited Blender scenes without preserving them. Keep lightweight proxies, optional sound off at startup and the shared project viewer.
- Preserve the difference between completed, current and future objectives. The existing completed objectives were supplied by Ken. Do not invent project metrics or label abstract thumbnails as technical figures.
- Test desktop and phone layouts, the annotation/reset flow, mid-flight destination changes, manual exit, instant travel, the conventional portfolio and direct case-study links. Screenshots and local browser harnesses in .playwright remain untracked.


## Engineering workspaces

- Read ENGINEERING_ASSETS.md before adding media or changing the robot. Keep private files outside public and src. Use tools/public-files.mjs for all approved static paths. Build via npm run build and verify dist in the preview server.
- Keep project content and registry keys aligned. Preserve the deliberate separation of measured results, preliminary estimates, course limits, educational diagrams and illustrative motion. Leave charts blank without reviewed data.
- Check direct case links and every applicable mode. Test assembly selection, sectioning, explode and reset, the two-flight pickup and return, chart imports, keyboard and touch controls, camera capture and reduced motion. Keep unannounced discoveries out of navigation and visitor documentation.
