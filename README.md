# The Aoki System

Ken Aoki Engineering Portfolio · Mechanical Engineering · University of Hawaiʻi at Mānoa

Explore a fictional planetary system or jump directly to a filterable engineering portfolio. Six planets represent experiences and areas of study. Fourteen moons link to projects. Both views read the same TypeScript records.

## V3 engineering experiences

Open [the local robot viewer](http://127.0.0.1:5174/#/project/stairs/interactive) when running the development server on port 5174. The case study includes inspection, a guided or manual stair course and nine development stages. The model is an original illustrative reconstruction. The 73-second competition record and 9.3 kg final mass are independent of the animation.

The magnetic circuit, results viewer, cold plate, CubeSat and Venus experiences are accessible directly from Projects or by selecting stations near their parent planets. The case studies use project photographs, CAD views and analysis exports from Ken’s portfolio. Downloadable CAD and numerical datasets have yet to be supplied. The incoming internship remains future work.

- [Model, data and media workflow](ENGINEERING_ASSETS.md)
- [Material still needed](ASSETS_NEEDED.md)
- [Engineering registry](src/engineering/data/registry.ts)
- [Static asset allowlist](tools/public-files.mjs)

Use npm run build for production. It runs the type checker, Vite and a separate copy step for cleared assets. Keep unapproved files out of public even during development.

## Flight and navigation

The opening shot follows AOKI-01 over the ocean planet. Select **Explore system** to fly to an experience or **Guided tour** for an automatic route. Use **Projects** for direct access to case studies. Select the shuttle to view Ken's personal mission timeline and inspect its 3D model.

The sliders button opens flight, accessibility and quality settings. To skip an individual flight, use **Skip transfer**. For all flights, enable instant travel. The speaker button enables synthesized interior sound. Manual steering is optional and uses a keyboard and pointer.

- [Flight model, controls and timing](FLIGHT.md)
- [Blender model generation and replacement](tools/blender/README.md)
- [Mission timeline](src/data/missionObjectives.ts)
- [Visual and flight settings](src/config/flight.ts)

## Run locally

Use Node.js 24 with npm. From the repository root, run each command separately.

```sh
npm ci
npm test
npm run dev
```

Open the local URL printed by Vite. Use `npm run typecheck` to check types, `npm run build` to build the static site, and `npm run preview` to serve the resulting `dist/` folder locally.

## Explore

- Drag to orbit, scroll or pinch to zoom, and use a right drag to pan the overview. Select a body or its label to focus. Use Back or Escape to retrace a selection.
- Open **Projects** to browse without using the scene. The conventional portfolio is also the WebGL fallback. Reduced motion starts the system paused.
- Share hash links such as `/#/system/rip`, `/#/portfolio/projects` or `/#/project/plate`. The server only needs to serve the root page.

## Structure

React and TypeScript handle the interface. React Three Fiber and Drei drive Three.js. Vite bundles the application, fonts and procedural graphics. The models are locally generated GLBs. No backend or external media is required.

| Change | File or folder |
| --- | --- |
| Introduction, experience, education and contact | `src/data/profile.ts` |
| Case studies, tags and media | `src/data/projects.ts` |
| Hierarchy, sizes, colors and orbital elements | `src/data/celestialBodies.ts` |
| Camera, sky and lighting | `src/config/scene.ts` |
| Typography, color and layout | `src/styles/` |
| Project media and resume | `public/` |

The project descriptions are a first draft. Project galleries show supplied figures. The interactive models and generic diagrams remain illustrations. The NASA placement is incoming for spring 2027. The university email and LinkedIn are included. A separate resume, source models and numerical exports are still needed.

## Delivery

This repository targets the root of `kenaoki314.github.io`. The Pages workflow builds with the npm lockfile and deploys `dist/` on a push to main or a manual run on main. Enable GitHub Actions as the Pages source before publishing.

See [CUSTOMIZATION.md](CUSTOMIZATION.md) for a walkthrough, [ROADMAP.md](ROADMAP.md) for ideas and [AGENTS.md](AGENTS.md) for maintenance guidance.
