// One-command launcher: node run.js
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const readline = require('readline');
const { execSync, spawn } = require('child_process');
const { createRequire } = require('module');

const backend = path.join(__dirname, 'backend');
const frontend = path.join(__dirname, 'frontend');
const run = (cmd, cwd) => execSync(cmd, { cwd, stdio: 'inherit' });
const ask = (q) =>
  new Promise((done) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    rl.question(q, (a) => { rl.close(); done(a); });
  });

async function main() {
  if (Number(process.versions.node.split('.')[0]) < 20) throw new Error('Please install Node.js 20 or newer.');
  if (!fs.existsSync(backend) || !fs.existsSync(frontend))
    throw new Error('Put run.js in the project folder, next to "backend" and "frontend".');

  const envFile = path.join(backend, '.env');
  if (!fs.existsSync(envFile)) {
    const password = await ask('Type your PostgreSQL password, then press Enter: ');
    fs.writeFileSync(envFile, [
      `DATABASE_URL=postgresql://postgres:${encodeURIComponent(password)}@localhost:5432/horde_survival`,
      `JWT_SECRET=${crypto.randomBytes(32).toString('hex')}`,
      'PORT=5000',
      'CLIENT_ORIGIN=http://localhost:5173',
      '',
    ].join('\n'));
  }
  const webEnv = path.join(frontend, '.env');
  if (!fs.existsSync(webEnv)) fs.writeFileSync(webEnv, 'VITE_API_URL=http://localhost:5000/api\n');

  console.log('\nInstalling packages (the first time takes a few minutes)...');
  run('npm install', backend);
  run('npm install', frontend);
  if (['exo-2', 'm-plus-rounded-1c'].some((f) => !fs.existsSync(path.join(frontend, 'node_modules', '@fontsource', f))))
    run('npm install @fontsource/exo-2 @fontsource/m-plus-rounded-1c', frontend);

  console.log('\nChecking the database...');
  const { Client } = createRequire(path.join(backend, 'package.json'))('pg');
  const match = fs.readFileSync(envFile, 'utf8').match(/^\s*DATABASE_URL\s*=\s*["']?([^"'\r\n]+)/m);
  if (!match) throw new Error('DATABASE_URL is missing. Delete backend/.env and run again.');
  const url = new URL(match[1].trim());
  const name = decodeURIComponent(url.pathname.slice(1));
  const query = async (database, sql, params) => {
    const target = new URL(url);
    target.pathname = '/' + database;
    const client = new Client({ connectionString: target.toString() });
    await client.connect();
    try { return await client.query(sql, params); } finally { await client.end(); }
  };
  const found = await query('postgres', 'SELECT 1 FROM pg_database WHERE datname = $1', [name]);
  if (!found.rowCount) await query('postgres', `CREATE DATABASE "${name.replace(/"/g, '""')}"`);
  const tables = await query(name, "SELECT to_regclass('public.users') AS t");
  if (!tables.rows[0].t) {
    run('npm run db:setup', backend);
    await query(name, 'DELETE FROM runs'); // fresh install starts with an empty leaderboard
  }

  console.log('\nStarting the game. Keep this window open. Press Ctrl+C to stop.\n');
  const start = (cmd, cwd) => spawn(cmd, { cwd, stdio: 'inherit', shell: true });
  const children = [start('npm run dev', backend), start('npm run dev -- --open', frontend)];
  children.forEach((c) => c.on('exit', (code) => {
    if (code) console.error('\nA server stopped. Read the message above, then press Ctrl+C.');
  }));
}

main().catch((err) => {
  console.error('\nCould not start:', err.message || err.code);
  if (err.code === '28P01') console.error('Wrong PostgreSQL password. Delete the file backend/.env and run again.');
  if (err.code === 'ECONNREFUSED') console.error('PostgreSQL is not running. Start it and run again.');
  process.exitCode = 1;
});
