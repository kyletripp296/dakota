# Dakota

Dakota is an open-source desktop companion that creates a stylized 3D dog from a
photo and lets it wander around the user's screen.

This is a privacy-first prototype. Photo analysis happens in memory on the
device. The app does not upload photos, use accounts or analytics, or write
generated models or images to disk.

## Current status

The first prototype includes:

- A transparent, frameless desktop window
- A locally rendered procedural 3D dog
- Automatic idle walking and bobbing
- A local photo picker that derives a visible coat palette
- A tray menu for hiding or quitting

The initial model is not yet a reconstruction of the uploaded dog. It is a
foundation for future local 3D reconstruction.

## Development

Requirements:

- Node.js 22+
- npm

```sh
npm install
npm start
```

## Privacy and data

Dakota must never be implemented as a cloud upload service. The intended data
flow is:

1. The user selects a photo.
2. The photo is decoded locally in memory.
3. Optional local models derive palette, pose, and 3D geometry.
4. Temporary image/model objects are released.
5. Only an optional user-created export can reach disk.

No runtime network API is required.
