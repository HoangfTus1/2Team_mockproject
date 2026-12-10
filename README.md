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

## Team Member
- Hoang Anh Tu: Main Developer