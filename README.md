# Horde Survival – Backend API

REST API for a Blue Archive themed horde survival game.
Stack: **Node.js (Express 5) + PostgreSQL**, JWT auth, bcrypt password hashing, Zod validation.

## Requirements
- Node.js 20+
- PostgreSQL 14+

## Setup
```bash

npm install

createdb horde_survival

cp .env

npm run db:setup

npm run dev
```

Demo accounts (created by `db:setup`): `admin / Admin@12345` (admin), `sensei / User@12345`, `arona / User@12345`.

## Project structure
```
db/            schema.sql, seed.sql
scripts/       setup-db.js
src/
  config/      env validation, DB pool
  routes/      URL -> controller mapping
  controllers/ HTTP layer (req/res)
  services/    business logic + SQL
  validators/  Zod schemas
  middlewares/ auth, role check, validate, central error handler
  utils/       AppError, response helpers
```

## ERD
```mermaid
erDiagram
  users ||--o{ runs : plays
  characters ||--o{ runs : "used in"
  schools ||--o{ characters : has
  users { int id PK
          string username UK
          string email UK
          string password_hash
          string role }
  schools { int id PK
            string name UK }
  characters { int id PK
               string name UK
               int school_id FK
               string role
               string weapon_type
               string attack_type
               int base_hp
               int base_attack
               float move_speed }
  runs { int id PK
         int user_id FK
         int character_id FK
         int score
         int wave_reached
         int enemies_killed
         int survival_seconds
         string note }
  revoked_tokens { uuid jti PK
                   timestamptz expires_at }
```

## API
Responses: `{ success: true, data, meta? }` or `{ success: false, message, errors? }`.
Protected routes need `Authorization: Bearer <token>`.

| Method | Path | Access | Description |
|---|---|---|---|
| POST | /api/auth/register | public | Create account `{username,email,password}` |
| POST | /api/auth/login | public | `{identifier (email or username), password}` |
| POST | /api/auth/logout | user | Revokes the current token |
| GET | /api/auth/me | user | Current user (use to restore session in lobby) |
| GET | /api/schools | public | List schools |
| GET | /api/characters | public | `?search&school_id&role&weapon_type&sort&order&page&limit` |
| GET | /api/characters/:id | public | Character detail |
| POST/PUT/DELETE | /api/characters[/:id] | admin | Manage characters |
| GET | /api/runs/leaderboard | public | `?character_id&sort&order&page&limit` |
| GET | /api/runs/me | user | My runs |
| GET | /api/runs/:id | public | Run detail |
| POST | /api/runs | user | Submit a finished run |
| PATCH | /api/runs/:id | owner/admin | Edit note |
| DELETE | /api/runs/:id | owner/admin | Delete run |

Quick test:
```bash
curl -X POST localhost:5000/api/auth/register -H "Content-Type: application/json" \
  -d '{"username":"sensei2","email":"s2@example.com","password":"Strong123"}'
curl "localhost:5000/api/characters?search=hi&sort=base_attack&order=desc"
```

## Git workflow (team)
- `main` is protected: merge only through Pull Requests.
- One branch per feature: `feature/auth`, `feature/characters`, `feature/runs`.
- Small, frequent commits by every member (e.g. `feat: add login endpoint`).
- Never commit `.env`.