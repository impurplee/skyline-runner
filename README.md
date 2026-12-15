# Skyline Runner
Joystick (left) steers, JUMP hops obstacles, DASH smashes obstacles/enemies and is briefly invulnerable. Collect crystals (⚡ bolts) to unlock skins. PC: WASD, Space, Shift, Esc.

## Optional assets (game runs fine without them)
Drop files into `public/assets/models/` and the game auto-loads them. `player.glb` is already included (Quaternius Universal Animation Library 2, CC0):
`player.glb`, `obstacle.glb`, `crystal.glb`, `enemy.glb`.
Audio is synthesized in code, so `public/assets/audio/` is unused.

### Mixamo player.glb
1. mixamo.com > Characters > **X Bot** > Download: FBX Binary, T-pose, **With Skin**.
2. Animations (search names): Idle, Running, Jump, a roll/slide for dash, Hit Reaction. Download each: FBX Binary, 30 FPS, **Without Skin**, **In Place** checked.
3. Blender (free): import all FBX files, rename each action to `idle`, `run`, `jump`, `dash`, `hit`, push each to an NLA track, File > Export > glTF Binary (.glb) with Animation on. Save as `player.glb`.

### CC0 props and sound ideas
- Quaternius (quaternius.com) and Kenney (kenney.nl): low-poly city, space or platformer kits. Export one box-like prop, one gem, one enemy and rename them to the filenames above.
- Poly Pizza (poly.pizza): search "crystal", "robot".
- Sounds: Kenney Audio packs, Freesound, Mixkit (not wired in; the code synthesizes sound).

## Build APK
Push to `main`; Actions > Build APK > download artifact `skyline-runner-apk`.
