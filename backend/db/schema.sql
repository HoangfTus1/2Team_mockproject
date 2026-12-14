CREATE TABLE IF NOT EXISTS users (
  id            SERIAL PRIMARY KEY,
  username      VARCHAR(30)  NOT NULL,
  email         VARCHAR(255) NOT NULL,
  password_hash VARCHAR(100) NOT NULL,
  role          VARCHAR(10)  NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS users_username_lower_idx ON users (lower(username));
CREATE UNIQUE INDEX IF NOT EXISTS users_email_lower_idx    ON users (lower(email));

CREATE TABLE IF NOT EXISTS schools (
  id   SERIAL PRIMARY KEY,
  name VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS characters (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(50) NOT NULL UNIQUE,
  school_id   INT NOT NULL REFERENCES schools(id) ON DELETE RESTRICT,
  role        VARCHAR(20) NOT NULL CHECK (role IN ('Attacker', 'Tanker', 'Healer', 'Supporter')),
  weapon_type VARCHAR(5)  NOT NULL CHECK (weapon_type IN ('AR','SMG','SG','SR','MG','HG','GL','RL','RG','MT','FT')),
  attack_type VARCHAR(10) NOT NULL CHECK (attack_type IN ('Explosive','Piercing','Mystic','Sonic')),
  base_hp     INT  NOT NULL CHECK (base_hp > 0),
  base_attack INT  NOT NULL CHECK (base_attack > 0),
  move_speed  REAL NOT NULL CHECK (move_speed > 0),
  description TEXT,
  image_url   VARCHAR(500),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS characters_school_idx ON characters (school_id);

CREATE TABLE IF NOT EXISTS runs (
  id               SERIAL PRIMARY KEY,
  user_id          INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  character_id     INT NOT NULL REFERENCES characters(id) ON DELETE RESTRICT,
  score            INT NOT NULL CHECK (score >= 0),
  wave_reached     INT NOT NULL CHECK (wave_reached >= 1),
  enemies_killed   INT NOT NULL CHECK (enemies_killed >= 0),
  survival_seconds INT NOT NULL CHECK (survival_seconds >= 0),
  note             VARCHAR(200),
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS runs_score_idx ON runs (score DESC);
CREATE INDEX IF NOT EXISTS runs_user_idx  ON runs (user_id);

CREATE TABLE IF NOT EXISTS revoked_tokens (
  jti        UUID PRIMARY KEY,
  expires_at TIMESTAMPTZ NOT NULL
);

ALTER TABLE users ADD COLUMN IF NOT EXISTS token_version INT NOT NULL DEFAULT 0;

CREATE TABLE IF NOT EXISTS password_resets (
  user_id    INT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  code_hash  CHAR(64)    NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  attempts   INT         NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE characters ADD COLUMN IF NOT EXISTS hp_pct     INT NOT NULL DEFAULT 100 CHECK (hp_pct BETWEEN 25 AND 300);
ALTER TABLE characters ADD COLUMN IF NOT EXISTS damage_pct INT NOT NULL DEFAULT 100 CHECK (damage_pct BETWEEN 25 AND 300);
ALTER TABLE characters ADD COLUMN IF NOT EXISTS speed_pct  INT NOT NULL DEFAULT 100 CHECK (speed_pct BETWEEN 25 AND 300);