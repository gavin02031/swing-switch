# Full-port source audit

This audit is based on the original browser source at `main` and the native bootstrap branch. It is a preservation plan, not a claim that the systems below already run on Switch.

## Original game composition

The original application entry point is `src/main.js`. It creates the browser canvas, loads the packed scene, creates the Three.js stage, generates the city, starts the game loop, binds controls, and connects audio, stats, race attempts, leaderboard and pause/results UI.

The project is not just a small movement demo. The source tree contains separate subsystems for:

- **World construction:** `src/world.js`, `src/world/**`, procedural districts, blocks, boroughs, bridge, river, rail, trains, ferries/trams and offloaded builders.
- **Rendering:** `src/render/**`, Three.js stage setup, GLSL passes, painterly surface materials, sky, air, shadows, radiance, finish/ink effects, puddles and post-processing.
- **Player:** `src/player/**`, rig/figure construction, clothing/material layers, movement, acrobatics, balance, climb, hang, swim, tricks, descent and animation/pose logic.
- **Gameplay and physics:** `src/game/**`, motor, play state, camera, tether/strand, zip, wall-run, parkour, water, wind, collision/clearance and movement geometry.
- **Race and records:** `src/game/routes/**`, course/checkpoints, HUD, minimap, panels, attempts, stats, saved best and leaderboard integration.
- **Input and UI:** `src/game/controls.js`, `src/game/input/**`, menus, gamepad, touch cluster, pointer look, camera assist, haptics and race overlays.
- **Audio:** `src/sound.js`, `src/sound/**`, plus `scripts/sound/**` which synthesizes the score and city sound effects offline.
- **Scene and character packaging:** `scripts/pack.mjs`, `scripts/rig.py`, `src/load.js`, `src/delivery.js`. The packed scene contains the player GLB, paintings and compressed glTF data.

## Hard platform boundaries found in source

The browser entry depends on DOM elements and browser events, `requestAnimationFrame`, `performance.now`, `document.hidden`, `localStorage`/`sessionStorage`, `matchMedia`, `navigator`, Web APIs for image decoding, `fetch`, WebCrypto, Web Workers, and a WebGL2 context through Three.js.

The current scene loader also expects an encrypted, same-origin Cloudflare Worker delivery flow in production. A console homebrew process cannot use that deployment path as-is. A native build must package the complete scene and audio locally and provide a local asset reader.

The original Three.js renderer uses WebGL2 and custom GLSL. The Switch homebrew SDL2 example available in the devkitPro ecosystem documents an OpenGL ES 2 path; that is not a drop-in WebGL2 implementation. We must choose and validate a compatible native graphics backend before attempting to run the original renderer. Do not claim that SDL2 alone makes the existing WebGL2 renderer compatible.

## Preservation strategy

1. Keep the original browser application and all original source modules intact.
2. Separate portable simulation/gameplay logic from browser host APIs incrementally, retaining the original formulas and state transitions.
3. Provide Switch host adapters for input, clock/frame scheduling, storage, audio, asset loading, haptics and lifecycle.
4. Package the exact original scene, textures, player rig and generated audio as local Switch resources. Remove network delivery only from the Switch target.
5. Port the renderer as a compatibility backend, mapping original material/shader behavior rather than redesigning the art direction.
6. Keep a feature-parity checklist. Any item that cannot be brought over must be explicitly marked blocked, never silently removed.

## Current native implementation

- `switch/source/platform.hpp` and `platform.cpp` expose normalized left/right stick axes and pressed/held button masks using libnx Pad.
- `switch/source/main.cpp` exercises the adapter in the libnx bootstrap screen.
- `switch/Makefile` and `.github/workflows/switch-homebrew.yml` build and upload the NRO/ELF/NACP.

The native application is still a bootstrap. No original Three.js scene, city, player, shaders, gameplay, race, menus or audio are integrated yet.
