import { W, H, update, draw, spawnEnemy, damagePlayer, explode, spawnPickup } from './tutorialEngine.js';
import { CHARACTERS } from '../data/characters.js';

export const DIFFICULTY = { easy: 0.75, normal: 1, hard: 1.4 };
const TYPES = {
  basic: {},
  runner: { speed: 1.8, hp: 0.6, color: '#ffd23f' },
  bomber: { color: '#ff8c1a' },
  tanker: { hp: 2.5, speed: 0.5, armor: 0.5, r: 22, color: '#5b6b8c' },
  divider: { hp: 1.5, r: 20, color: '#8d5bd6' },
  student: { hp: 15, armor: 0.2, r: 24 },
};

function add(g, type, extra = {}) {
  const t = TYPES[type], n = g.round, m = g.mult;
  const hp = (30 + n * 8) * (t.hp || 1) * m;
  spawnEnemy(g, { hp, speed: Math.min(130, 55 + n * 3) * (t.speed || 1), x: extra.x, y: extra.y });
  const e = g.enemies[g.enemies.length - 1];
  Object.assign(e, { type, armor: t.armor || 0, r: t.r || 14, dmg: (type === 'student' ? 22 : 10) * m, throwT: 2, gen: 0 }, extra);
  return e;
}

function nextRound(g) {
  const n = ++g.round;
  const pool = ['basic', 'basic', 'runner', 'bomber', 'tanker', 'divider'].slice(0, 1 + n);
  for (let i = 0; i < Math.min(40, 3 + n * 2); i++) add(g, pool[Math.floor(Math.random() * pool.length)]);
  if (n % 10 === 0) {
    const others = CHARACTERS.filter((c) => c.id !== g.character.id);
    add(g, 'student', { student: others[Math.floor(Math.random() * others.length)] });
  }
}

export function startEndless(g, difficulty) {
  Object.assign(g, { round: 0, mult: DIFFICULTY[difficulty], bombs: [], icons: {} });
  g.flags.mortal = true;
  g.buffT = 8;
  nextRound(g);
}

const GOOD = ['damage', 'healing', 'invincible', 'shield'], BAD = ['lightning', 'curse'];
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const dropBuff = (g, x, y) => spawnPickup(g, Math.random() < 0.75 ? pick(GOOD) : pick(BAD), x, y);

const bomb = (g, x, y, fuse) => g.bombs.push({ x, y, t: fuse });

export function stepEndless(g, dt) {
  const before = g.enemies.slice(), p = g.player;
  update(g, dt);
  before.filter((e) => e.dead).forEach((e) => {
    if (e.type === 'bomber') bomb(g, e.x, e.y, 0.6);
    if (e.type === 'divider' && e.gen < 2) {
      [-22, 22].forEach((dx) => {
        const c = add(g, 'divider', { x: e.x + dx, y: e.y, gen: e.gen + 1 });
        c.hp = c.maxHp = e.maxHp / 2; c.r = e.r * 0.75;
      });
    }
  });
  before.filter((e) => e.dead && Math.random() < 0.08 && e.x > 40 && e.x < W - 40 && e.y > 40 && e.y < H - 40)
    .forEach((e) => dropBuff(g, e.x, e.y));
  g.buffT -= dt;
  if (g.buffT <= 0) {
    g.buffT = 12;
    if (g.pickups.length < 3) dropBuff(g, 60 + Math.random() * (W - 120), 60 + Math.random() * (H - 120));
  }
  g.pickups.forEach((pk) => { pk.age = (pk.age || 0) + dt; });
  g.pickups = g.pickups.filter((pk) => pk.age < 15);
  g.enemies.forEach((e) => {
    if (e.type !== 'bomber' && e.type !== 'student') return;
    e.throwT -= dt;
    const onScreen = e.x > 0 && e.x < W && e.y > 0 && e.y < H;
    if (e.throwT <= 0 && onScreen && e.stun <= 0) {
      e.throwT = e.type === 'student' ? 1.6 : 3.5;
      bomb(g, p.x, p.y, 1);
    }
  });
  g.bombs.forEach((b) => {
    b.t -= dt;
    if (b.t <= 0) explode(g, b.x, b.y, '#ff8c1a', '#fff3b0', 1.2);
    if (b.t <= 0 && Math.hypot(p.x - b.x, p.y - b.y) < 60 + p.r) damagePlayer(g, 18 * g.mult);
  });
  g.bombs = g.bombs.filter((b) => b.t > 0);
  if (!g.enemies.length && !p.dead) nextRound(g);
}

export function drawEndless(ctx, g, imgs) {
  draw(ctx, g, imgs);
  ctx.save();
  ctx.lineWidth = 3;
  g.bombs.forEach((b) => {
    ctx.strokeStyle = '#ff5a36';
    ctx.beginPath(); ctx.arc(b.x, b.y, 60, 0, 7); ctx.stroke();
  });
  g.enemies.forEach((e) => {
    const color = e.student?.color || TYPES[e.type]?.color;
    if (!color) return;
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, 7); ctx.fill();
    if (!e.student) return;
    const img = g.icons[e.student.id] || (g.icons[e.student.id] = Object.assign(new Image(), { src: e.student.icon }));
    if (img.complete && img.naturalWidth) ctx.drawImage(img, e.x - e.r, e.y - e.r, e.r * 2, e.r * 2);
    ctx.strokeStyle = '#e02440';
    ctx.strokeRect(e.x - e.r, e.y - e.r, e.r * 2, e.r * 2);
  });
  ctx.fillStyle = '#12213f';
  ctx.fillRect(W / 2 - 60, 8, 120, 30);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 18px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(`Round ${g.round}`, W / 2, 29);
  ctx.restore();
}