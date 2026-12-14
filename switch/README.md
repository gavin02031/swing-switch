# Swing Switch — native port

This directory is the native Nintendo Switch homebrew target. It is deliberately
separate from the existing Vite/Three.js browser build so the original game keeps
working while the console port is developed.

## Current milestone

**Platform bootstrap:** a libnx application with a controller-driven status screen.
It verifies the devkitA64/libnx build pipeline and gives the project a native
entry point. It does not render the city or run the full game yet.

## Build

Use devkitPro's Switch development environment (devkitA64, libnx and the Switch
build rules), then run:

```sh
make -C switch
```

The output is `switch/swing-switch.nro`. Copy it to
`sdmc:/switch/swing-switch/swing-switch.nro` and launch it from the Homebrew Menu.

The same build runs in CI using the official `devkitpro/devkita64` container.

## Port architecture

The native port is being introduced in layers:

1. **Platform/runtime** — libnx lifecycle, controller input, logging and save paths.
2. **Graphics backend** — native Switch rendering. The current web renderer depends
   on Three.js/WebGL2; it cannot be loaded as a browser bundle by hbmenu. The
   native renderer must replace that runtime while preserving the game's look.
3. **World** — port the procedural city builders and collision geometry.
4. **Player** — adapt the existing procedural rig/pose solvers to a native skeleton
   and renderer. The original player animation code is procedural, not a folder of
   interchangeable animation clips.
5. **Game systems** — swinging/tether physics, parkour, climbing, race checkpoints,
   pause/settings, audio and persistence.
6. **Optimization** — profile on Switch Lite, then tune draw calls, geometry,
   shader complexity, streaming and frame pacing.

## Important source/asset notes

- The browser game is built around Three.js 0.180 and custom GLSL shaders.
- City geometry is generated from JavaScript modules under `src/world/`.
- Player movement and procedural posing live under `src/player/` and
  `src/game/`.
- The existing browser package step packs a scene asset; it is not a Switch asset
  pack and does not produce an NRO.
- The upstream README documents a separately obtained Renderpeople character
  source model. The USDZ supplied separately must be checked for its skeleton,
  mesh/material compatibility and redistribution rights before it becomes the
  game's packaged character.
- The upstream project is MIT-licensed. Keep its license and attribution with
  any derivative distribution, and track third-party asset terms separately.

## Performance target

First target: stable 30 FPS on Switch Lite with reduced internal resolution and
quality tiers. 60 FPS is a later optimization target, not a promise at bootstrap.


## Full-port preservation rule

The port must preserve the original game's world, art direction, physics, movement, procedural character posing, race mode, checkpoints, records, audio and UI behavior. See [PORT_AUDIT.md](PORT_AUDIT.md) for the source inventory and browser/native compatibility boundaries. The current bootstrap is only the platform foundation; it is not feature parity.

The browser source remains the behavioral reference. Do not replace the original gameplay with newly invented movement or a simplified city. Extract and adapt the existing logic, keeping formulas and state transitions traceable to their original modules.
