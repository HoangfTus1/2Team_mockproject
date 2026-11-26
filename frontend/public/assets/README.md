# Game assets

Everything in this folder is served as-is at `/assets/...` (e.g. `public/assets/audio/music/menu/main.mp3` -> `http://localhost:5173/assets/audio/music/menu/main.mp3`).
The folders are empty on purpose (each has a `.gitkeep`). Drop your files in; you can delete a `.gitkeep` once a folder has real files.

| Folder | Put here |
|---|---|
| `models/characters` | 3D student models (`.glb` / `.gltf`), e.g. `shiroko.glb` |
| `models/enemies` | Enemy models |
| `models/weapons` | Weapon models |
| `models/props` | Pickups, crates, obstacles, decorations |
| `models/environment` | Map pieces, terrain, skyboxes (3D) |
| `textures/*` | Textures for characters, enemies, environment, UI |
| `animations` | Standalone animation clips (if not baked into the models) |
| `backgrounds/menu` | Menu / lobby background (`main.jpg` is picked up automatically) |
| `backgrounds/maps` | One image per map, named by map id: `abydos-desert.jpg`, `gehenna-ruins.jpg`, `trinity-courtyard.jpg`, `millennium-lab.jpg` |
| `characters/portraits` | Square portrait per student: `<name>.png` (lower-case, e.g. `shiroko.png`) - shown in Level Setup |
| `characters/icons` | Small icons per student |
| `audio/music/menu` | Menu background music (`main.mp3` is picked up automatically) |
| `audio/music/battle` | In-game background music (`main.mp3` is picked up automatically) |
| `audio/sfx/weapons` | Gun shots, reload, empty-click... |
| `audio/sfx/characters` | Student sounds: hurt, skill, death... |
| `audio/sfx/enemies` | Enemy sounds |
| `audio/sfx/ui` | Button clicks, menu sounds, jingles |
| `audio/sfx/environment` | Ambient sounds, explosions |
| `audio/voice` | Voice lines |
| `vfx/particles` `muzzle` `impacts` `skills` `explosions` | Sprite sheets, particle textures, effect models |
| `ui/icons` `hud` `fonts` `cursors` | UI art, HUD elements, fonts, custom cursors |

## Naming rules
- lower-case, words separated by `-`, no spaces: `gehenna-ruins.jpg`, `shiroko.png`
- Student files use the student's name from the database, lower-cased: `Shiroko` -> `shiroko.png` / `shiroko.glb`
- Keep each file reasonably small; very large models/audio make the repo heavy (consider Git LFS for big files)

## How the code finds them
All URLs are built in one place: `src/config/assets.js`. If a file is missing, the UI falls back to a placeholder
(for example a coloured letter instead of a portrait) and audio simply stays silent, so nothing breaks while assets are being added.
