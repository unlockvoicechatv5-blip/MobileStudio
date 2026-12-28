# MobileStudio feature roadmap

MobileStudio is an independent project. This roadmap uses Rustudio's public feature list as a capability reference; it does not copy Rustudio's source code, branding, or assets.

## Current preview (implemented)

- Responsive React/Vite editor shell
- Three.js viewport with orbit and zoom
- Add box, sphere and cylinder scene objects
- Explorer selection and basic transform/color properties
- Import/export MobileStudio JSON project files
- On-device local autosave and restore for the current project
- Bounded undo/redo history for scene edits
- Duplicate selected scene objects
- Luau text editing (no execution)
- Prompt-based starter scene templates for obstacle courses, simulators and tycoons
- Starter Luau script drafts for those templates
- GitHub Actions web build

## Not implemented yet

- Actual AI model connection that can inspect and edit the open project
- Secure AI provider configuration and server-side key handling
- Real Luau VM, Roblox API compatibility and script debugging
- Roblox .rbxl/.rbxlx and .rbxm/.rbxmx import/export
- Real physics, humanoids, character controllers, audio and GUI runtime
- Move/scale/rotate gizmos and crash-safe recovery
- Terrain, animation editor, rigging and keyframes
- Asset Manager, Creator Store/Toolbox integration and model import
- Play/Run with separate server/client and multi-client simulation
- Device simulator, plugins, addons, themes and profiler
- Secure Roblox account linking, place browsing, cloud save and publishing
- Team Create and live collaboration
- Native Android APK

## Build sequence

### 1. Editor foundation
Implement scene hierarchy, instance types, transform gizmos, undo/redo, autosave, project validation and robust mobile panels.

### 2. Game runtime
Integrate a real Luau VM and progressively implement the Roblox APIs used by real projects. Add physics, characters, GUI, audio, rendering and server/client play modes. Publish compatibility tests and clearly report unsupported APIs.

### 3. AI assistant
Add a provider-backed assistant that can read the current project, propose a plan, show diffs, ask before applying changes, create/edit instances and scripts, run tests, and explain errors. Keep provider keys server-side; never expose Roblox session credentials to AI providers.

### 4. Roblox project and account workflows
Implement documented, permitted account authorization and scoped publishing. Never collect raw passwords or session cookies. Add place list, open, save, version checks, explicit publish confirmation and disconnect controls.

### 5. Assets and collaboration
Add model/media import, asset manager, plugin sandbox, team collaboration, presence, conflict handling and read-only mode.

### 6. Release
Add Android packaging, signed build pipeline, dependency and secret scanning, automated tests, device testing, and release artifacts. A web ZIP is not an Android APK.

## Release rule

Do not label a feature complete until it works in a test, its limitations are documented, and it has been checked on Android. A successful Vite build only proves the web bundle compiles; it does not prove Roblox compatibility or publishing works.
