# Horde Survival

A horde survival web game.

- `backend/`  - REST API (Node.js + Express 5 + PostgreSQL, JWT auth). Details, API table and ERD: [backend/README.md](backend/README.md)
- `frontend/` - React 18 + Vite + React Router client

## Game flow
1. **Lobby**: register or log in to create new player.
2. **Main menu**: Start Game, Tutorial, Settings, Logout. The player with **highest round** is shown next to the menu.
3. **Tutorial**: 10 levels, each introducing one feature (unlocked in order).
4. **Settings**: rebindable controls (default WASD, left click = fire, right click = reload, L Shift = sprint), music volume, sound volumes (music/UI, gun, character) and *Reset to default*.
5. **Level setup**: choose a character (search + filter + sort, loaded from the API), a map and a difficulty.
6. **Game**: on game over the run is sent to the API; the best round is displayed on the menu.xcce
7. **Records**: your runs (edit note / delete) and the global leaderboard.

## Requirements
- Node.js 20+
- PostgreSQL 14+

## Setup & run
```bash

cd backend
npm install
createdb horde_survival                
cp .env.example .env                   
npm run db:setup                       
npm run dev

cd frontend
npm install
cp .env.example .env                   
npm run dev
```
Demo accounts: `admin / Admin@12345`, `player / User@12345`.

### Environment variables
| File | Variable | Meaning |
|---|---|---|
| `backend/.env` | `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `PORT`, `CLIENT_ORIGIN` | see `backend/.env.example` (`CLIENT_ORIGIN` must equal the frontend URL) |
| `frontend/.env` | `VITE_API_URL` | Base URL of the backend API |

`.env` files are git-ignored; commit only the `.env.example` files.

## Frontend structure
```
frontend/src/
  api/         fetch client + auth / characters / runs endpoints
  context/     Auth, Settings, GameSetup, Tutorial state
  pages/       Lobby, Menu, Settings, Tutorial(+Level), LevelSetup, Game, Records
  components/  shared UI (forms, states, sliders, key binding, pagination...)
  config/      game config (maps, difficulties, tutorial) and asset URLs
  game/        GameCanvas.jsx = placeholder where the real game engine plugs in
  audio/       AudioManager (reads the Settings volumes)
  utils/       validation, keybind helpers, hooks
frontend/public/assets/   empty asset folders (3D models, audio, vfx, backgrounds...) - see its README
```

## Plugging in the game
`frontend/src/game/GameCanvas.jsx` is a placeholder. Replace its body with your renderer (e.g. Three.js).
It receives `config = { character, map, difficulty, controls }` and must call
`onGameOver({ wave, score, kills, seconds })` when the player dies; the app then saves the run and updates the record.
In development builds the placeholder shows a "Simulate game over" panel so the whole flow can be tested before the game exists.

## Git workflow (team)
- `main` is protected: merge only through Pull Requests.
- One branch per feature, e.g. `feature/auth-ui`, `feature/settings`, `feature/level-setup`.
- Small, frequent commits by every member (e.g. `feat: add settings page`).
- Never commit `.env`.
