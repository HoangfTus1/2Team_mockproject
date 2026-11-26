const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const env = require('../src/config/env');
const { pool } = require('../src/config/db');

const read = (f) => fs.readFileSync(path.join(__dirname, '..', 'db', f), 'utf8');

(async () => {
  try {
    await pool.query(read('schema.sql'));
    await pool.query(read('seed.sql'));

    const adminPw = await bcrypt.hash(process.env.SEED_ADMIN_PASSWORD || 'Admin@12345', env.BCRYPT_ROUNDS);
    const userPw = await bcrypt.hash(process.env.SEED_USER_PASSWORD || 'User@12345', env.BCRYPT_ROUNDS);
    const users = [
      ['admin', 'admin@example.com', adminPw, 'admin'],
      ['sensei', 'sensei@example.com', userPw, 'user'],
      ['arona', 'arona@example.com', userPw, 'user'],
    ];
    for (const u of users) {
      await pool.query(
        `INSERT INTO users (username, email, password_hash, role) VALUES ($1,$2,$3,$4)
        ON CONFLICT DO NOTHING`, u);
    }

    const { rows } = await pool.query('SELECT COUNT(*)::int AS n FROM runs');
    if (rows[0].n === 0) {
      await pool.query(`
        INSERT INTO runs (user_id, character_id, score, wave_reached, enemies_killed, survival_seconds, note)
        SELECT u.id, c.id, v.score, v.wave, v.kills, v.secs, v.note
        FROM (VALUES
          ('sensei', 'Shiroko', 15200, 12, 480, 610, 'First clear!'),
          ('sensei', 'Hoshino', 9800,  8,  300, 420, NULL),
          ('arona',  'Aris',    22100, 15, 620, 780, 'Railgun is fun'),
          ('arona',  'Hina',    18400, 13, 540, 690, NULL),
          ('sensei', 'Aru',     12500, 10, 390, 520, 'Needs better dodging')
        ) AS v(username, char_name, score, wave, kills, secs, note)
        JOIN users u ON u.username = v.username
        JOIN characters c ON c.name = v.char_name`);
    }
    console.log('Database ready. Demo logins: admin / sensei / arona (see .env.example for passwords).');
  } catch (err) {
    console.error('DB setup failed:', err.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
})();
