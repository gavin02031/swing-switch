# ThreeFold conversion track (experimental)
  
This is a forward port of the existing MIT Swing City source, not a substitute game. The browser build remains unchanged unless the explicit portable city flag is set. No game music or external model is fetched. The original source is the reference for gameplay.

## Build-host workflow

From the repository root, with Node 24 and the original npm dependencies:
  
```sh
npm ci
npx playwright-core install chromium
node switch/threefold/export.mjs
cd switch/threefold
npm install
npm run validate
npm run project
```
  
ThreeFold is pinned to upstream commit 556339d0db9ebe22dfab16f72dcbdaebcf3140f2 (release branch, SDK 0.1.2). Its own toolchain may require Java 25 and Bob setup. This is an experimental conversion; the project export is not a Switch binary.

The authoring browser runs the original city builders (all 27 in their original order) with low-tier geometry and no GPU buffer disposal. It writes standard GLB pieces, collision records, reference trajectories from the original motor at 60 Hz, and an omission report. No browser, Node or JavaScript runtime is required by the eventual Defold scene. The original JS, custom shaders, assets and physics remain in the repository. The source geometry is not redrawn.

The wash material is approximated using vertex tint and original card atlas when supported. Custom shaders, procedural sky, effects, animated traffic, player rigs, morphs, dynamic gameplay, collision runtime, and race state are **not yet ported**. Skipped objects are listed in the manifest; do not claim parity from a successful project build. Source character scan requires a separately authorized local model; the export does not need or fetch it.

## Homebrew vs. official Switch

ThreeFold compiles gameplay TypeScript into Lua and Three.js authoring scenes into Defold resources. Its Switch console target is gated by Defold's approved-developer support. It does not build libnx NROs. Keep the existing switch/Makefile and native homebrew branch separate. The exported GLBs and original collision/physics traces can serve a future libnx renderer/runtime; alternatively an approved console build can use the generated Defold project. Neither route is proven on Switch by this step. Do not distribute a renamed desktop executable as a Switch build.

Next acceptance gate: capture produced geometry and compare several original views with converted Defold frames; then port the original motor and camera behavior against the generated fixed-step reference, before claiming gameplay.
