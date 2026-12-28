# MobileStudio

MobileStudio is an original mobile-first 3D game creation workspace. It is an independent implementation, not a copy of Rustudio's source code, assets, or branding.

## Current foundation

- Responsive editor shell designed for Android-sized screens and desktop browsers
- Interactive Three.js 3D viewport with orbit and zoom controls
- Create box, sphere, and cylinder objects
- Select scene objects from the Explorer or viewport
- Edit object name, position, scale, and color
- Export and import project JSON files
- On-device autosave and restore, bounded undo/redo history, and object duplication
- Luau text editor workspace (editing only; script execution is not implemented yet)
- Play-test UI state (simulation/runtime is not implemented yet)
- Prompt-based starter scene templates for obstacle courses, simulators, and tycoons, with editable scene objects and starter Luau script drafts
- GitHub Actions production build verification

## Account safety

MobileStudio Preview 0.1.0 does not implement Roblox sign-in, account linking, cloud accounts, or publishing. It does not request Roblox passwords, session cookies, or two-factor codes. Secure Roblox authorization and publishing must be implemented and reviewed before those features are released. See SECURITY.md.

## Android APK

GitHub Actions builds an installable Android debug APK and attaches it to the GitHub Release. Download the `.apk` asset from the Releases page and install it on an Android device. This is currently an unsigned debug APK for testing, not a Play Store production-signed build.

## Run locally

Requires Node.js 20 or newer.

```
npm install
npm run dev
```

Open the local URL printed by Vite.

## Build

```
npm run build
npm run preview
```

## Important status

This is an early working editor foundation, not a finished Rustudio-equivalent product. Terrain tools, real Luau execution, animation, asset importing, multiplayer, cloud saves, a connected AI model (the current Builder is template-based), Roblox account linking/publishing, and production-signed Play Store packaging are not implemented yet. A debug APK is built by GitHub Actions for testing. See ROADMAP.md for the full feature plan. They must be developed and tested as separate systems before a public release.

## Build checks

GitHub Actions runs the production web build on pushes and pull requests to main.
