# MobileStudio

MobileStudio is an original mobile-first 3D game creation workspace. It is an independent implementation, not a copy of Rustudio's source code, assets, or branding.

## Current foundation

- Responsive editor shell designed for Android-sized screens and desktop browsers
- Interactive Three.js 3D viewport with orbit and zoom controls
- Create box, sphere, and cylinder objects
- Select scene objects from the Explorer or viewport
- Edit object name, position, scale, and color
- Export and import project JSON files
- Luau text editor workspace (editing only; script execution is not implemented yet)
- Play-test UI state (simulation/runtime is not implemented yet)
- GitHub Actions production build verification

## Run locally

Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Build

```bash
npm run build
npm run preview
```

## Important status

This is an early working editor foundation, not a finished Rustudio-equivalent product. Terrain tools, real Luau execution, animation, asset importing, multiplayer, cloud saves, AI generation, and Android APK packaging are not implemented yet. They must be developed and tested as separate systems before a public release.

## Build checks

GitHub Actions runs the production web build on pushes and pull requests to `main`.
