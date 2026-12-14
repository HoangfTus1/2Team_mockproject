import { BUFFS, BUFF_ICON_BASE } from '../data/buffs.js';
import { DEFAULT_SETTINGS } from '../config/settings.js';
import { bindingLabel } from '../utils/keybinds.js';

export const W = 960;
export const H = 600;
export const DEFAULT_CONTROLS = { ...DEFAULT_SETTINGS.controls, skill: 'KeyE' };

export const SKILLS = {
  shieldShotgun: { time: 6, shield: 80, slow: 0.5, pellets: 8, ammoPerShot: 3 },
  waveBurst: { waves: 10, perWave: 5, interval: 0.12 },
  laser: { halfWidth: 16 * 1.3 },
  explosiveRound: { mult: 4, radius: 100 },
  haste: { time: 8, fireRateMult: 2 },
  lockBarrage: { range: 340, half: 0.61, bullets: 10, interval: 0.08, lockTime: 1.2 },
  lifesteal: { time: 10, rate: 0.3 },
  railDash: { length: 420, minLength: 60, build: 0.2, speed: 1300, damage: 25, knock: 180, side: 520, stun: 0.9 },
  pinkZone: { time: 8, radius: 120, critChance: 0.1, critMult: 2 },
};

const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function createGame({ character, controls = DEFAULT_CONTROLS, map = null }) {
  const ct = { ...DEFAULT_CONTROLS, ...controls };
  const g = {
    t: 0, map, controls: ct, keys: new Set(), mouse: { x: W / 2 + 100, y: H / 2 },
    labels: { skill: bindingLabel(ct.skill), reload: bindingLabel(ct.reload) },
    bullets: [], enemies: [], pickups: [], effects: [], strikes: [], zones: [], rails: [], beams: [],
    timers: [], waypoints: [], flags: {}, toast: null, character: null,
    wave: { active: false, n: 0, delay: 0, spawning: false },
    stats: { moved: 0, sprinted: 0, shots: 0, kills: 0, reloads: 0, waypoints: 0, skillUses: 0, wavesCleared: 0, pickups: {}, damageTaken: 0 },
    player: { x: W / 2, y: H / 2, r: 16, aim: 0, fireCd: 0, reloadT: 0, skillCd: 0, slowT: 0, shotgunT: 0, skillShield: 0, lifestealT: 0, dash: null, buffs: {}, shield: 0, hp: 100, maxHp: 100, ammo: 0, hurt: 0 },
  };
  setCharacter(g, character);
  return g;
}

export function setCharacter(g, c) {
  g.character = c;
  const p = g.player;
  p.maxHp = c.stats.hp; p.hp = c.stats.hp; p.ammo = c.stats.ammo;
  p.reloadT = 0; p.skillCd = 0; p.slowT = 0;
  p.shotgunT = 0; p.skillShield = 0; p.lifestealT = 0; p.dash = null; p.blastReady = false; p.hasteT = 0;
  g.zones = []; g.rails = [];
}

const say = (g, text) => { g.toast = { text, t: 2.2 }; };

export function spawnEnemy(g, o = {}) {
  let { x, y } = o;
  if (x === undefined) {
    const side = Math.floor(Math.random() * 4);
    x = side === 0 ? -20 : side === 1 ? W + 20 : rand(40, W - 40);
    y = side === 2 ? -20 : side === 3 ? H + 20 : rand(40, H - 40);
  }
  g.enemies.push({ x, y, r: 14, hp: o.hp || 40, maxHp: o.hp || 40, speed: o.speed ?? 55, dmg: 10, cd: 0, dummy: !!o.dummy, flash: 0, kx: 0, ky: 0, stun: 0, lockT: 0 });
}

export function spawnPickup(g, type, x, y) {
  g.pickups.push({ type, x, y, bob: Math.random() * 6 });
}

export function tryReload(g) {
  const p = g.player;
  if (p.reloadT > 0 || p.ammo >= g.character.stats.ammo) return;
  p.reloadT = g.character.stats.reload;
}

export function explode(g, x, y, color = '#ff9a3c', hi = '#fff3b0', size = 1) {
  const R = 50 * size;
  g.effects.push({ glow: true, x, y, life: 0.3, max: 0.3, r: R * 1.4, color });
  g.effects.push({ ring: true, x, y, life: 0.4, max: 0.4, r: R, color });
  g.effects.push({ ring: true, thin: true, x, y, life: 0.6, max: 0.6, r: R * 1.8, color: hi });
  for (let i = 0; i < 18; i++) {
    const a = Math.random() * Math.PI * 2, s = rand(60, 220) * size;
    g.effects.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rand(0.3, 0.6), max: 0.6, r: rand(2, 5), color: i % 2 ? color : hi });
  }
  for (let i = 0; i < 7; i++) {
    const a = Math.random() * Math.PI * 2, s = rand(15, 70) * size;
    g.effects.push({ smoke: true, x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rand(0.6, 1), max: 1, r: rand(8, 14) * size, color: '#6b6b7a' });
  }
}

function hurtEnemy(g, e, dmg, { steal = true } = {}) {
  if (e.dead) return;
  const p = g.player;
  if (steal && p.lifestealT > 0) p.hp = Math.min(p.maxHp, p.hp + Math.min(dmg, e.hp) * SKILLS.lifesteal.rate);
  e.hp -= dmg * (1 - (e.armor || 0)); e.flash = 0.1;
  if (e.hp > 0) return;
  e.dead = true; g.stats.kills++;
  explode(g, e.x, e.y);
  if (e.dummy && g.flags.respawnDummies) g.timers.push({ at: g.t + 1, fn: () => spawnEnemy(g, { dummy: true, x: rand(120, W - 120), y: rand(100, H - 100) }) });
  if (!e.dummy && g.flags.respawnEnemies) g.timers.push({ at: g.t + 2, fn: () => spawnEnemy(g, {}) });
}

export function damagePlayer(g, amount) {
  const p = g.player;
  if (p.buffs.invincible || p.dash) return;
  if (p.buffs.curse) amount *= BUFFS.curse.incomingMultiplier;
  if (p.skillShield > 0) { const a = Math.min(p.skillShield, amount); p.skillShield -= a; amount -= a; }
  if (p.shield > 0) { const a = Math.min(p.shield, amount); p.shield -= a; amount -= a; }
  if (amount <= 0) return;
  p.hp -= amount; p.hurt = 0.2; g.stats.damageTaken += amount;
  if (p.hp <= 0 && g.flags.mortal) p.dead = true;
  else if (p.hp <= 0) { p.hp = p.maxHp; say(g, 'You fainted! HP restored (tutorial only).'); }
}

function fire(g, ang, dmg, spd, life, o = {}) {
  const p = g.player;
  g.bullets.push({ x: p.x + Math.cos(ang) * 20, y: p.y + Math.sin(ang) * 20, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, dmg, life, color: o.color || '#ffffff', r: o.r || 4, blast: !!o.blast });
}

const dmgMult = (g) => (g.player.buffs.damage ? BUFFS.damage.multiplier : 1);

const inPinkZone = (g) => g.zones.some((z) => Math.hypot(g.player.x - z.x, g.player.y - z.y) < z.r);

function shoot(g) {
  const p = g.player, s = g.character.stats;
  p.fireCd = 1 / (s.fireRate * (p.hasteT > 0 ? SKILLS.haste.fireRateMult : 1));
  const ammoCost = p.shotgunT > 0 ? SKILLS.shieldShotgun.ammoPerShot : 1;
  if (!g.flags.infiniteAmmo) p.ammo = Math.max(0, p.ammo - ammoCost);
  g.stats.shots++;
  let mult = dmgMult(g);
  const crit = inPinkZone(g) && Math.random() < SKILLS.pinkZone.critChance;
  if (crit) { mult *= SKILLS.pinkZone.critMult; g.effects.push({ ring: true, x: p.x, y: p.y, life: 0.3, max: 0.3, r: 40, color: '#ff4fa3' }); }
  if (p.shotgunT > 0) {
    for (let i = 0; i < SKILLS.shieldShotgun.pellets; i++) fire(g, p.aim + rand(-0.3, 0.3), s.damage * 0.9 * mult, rand(520, 680), 0.28, { color: crit ? '#ff4fa3' : '#ffd27a', r: 3 });
    explode(g, p.x + Math.cos(p.aim) * 24, p.y + Math.sin(p.aim) * 24, '#ffd27a');
  } else {
    const o = crit ? { color: '#ff4fa3', r: 6 } : {};
    if (p.blastReady) {
      p.blastReady = false;
      fire(g, p.aim, s.damage * mult, 640, 1.1, { color: '#ff4fa3', r: 9, blast: true });
    } else if (p.hasteT > 0) {
      [-0.06, 0.06].forEach((off) => fire(g, p.aim + off, s.damage * mult, 760, 1.1, o));
    } else {
      fire(g, p.aim, s.damage * mult, 760, 1.1, o);
    }
  }
}

function blastAt(g, x, y, dmg) {
  const k = SKILLS.explosiveRound;
  g.enemies.forEach((e) => { if (!e.dead && Math.hypot(e.x - x, e.y - y) < k.radius + e.r) hurtEnemy(g, e, dmg); });
  explode(g, x, y, '#ff4fa3', '#ffd1e8', 2);
  g.effects.push({ ring: true, x, y, life: 0.45, max: 0.45, r: k.radius, color: '#ff4fa3' });
}

function knockEnemy(g, e, ux, uy) {
  const p = g.player, k = SKILLS.railDash;
  hurtEnemy(g, e, k.damage * dmgMult(g));
  if (e.dead || e.dummy) return;
  const nx = -uy, ny = ux;
  const side = ((e.x - p.x) * nx + (e.y - p.y) * ny) >= 0 ? 1 : -1;
  e.kx = ux * k.knock + nx * side * k.side;
  e.ky = uy * k.knock + ny * side * k.side;
  e.stun = k.stun;
}

export function castSkill(g) {
  const p = g.player, c = g.character;
  if (p.skillCd > 0) return;
  p.skillCd = c.skill.cooldown * (g.flags.cdScale || 1);
  g.stats.skillUses++;
  const dm = dmgMult(g);
  if (c.skill.id === 'shield_shotgun') {
    const k = SKILLS.shieldShotgun;
    p.shotgunT = k.time; p.skillShield = k.shield; p.slowT = k.time;
    say(g, 'Shield up! Every shot is a shotgun blast. Slowed for 6s.');
  } else if (c.skill.id === 'lifesteal') {
    p.lifestealT = SKILLS.lifesteal.time;
    say(g, 'Bloodlust! +30% lifesteal for 10s.');
  } else if (c.skill.id === 'pink_zone') {
    const k = SKILLS.pinkZone;
    g.zones = [{ x: p.x, y: p.y, r: k.radius, life: k.time, max: k.time }];
    say(g, 'Pink area! 10% chance for double damage while you stand inside.');
  } else if (c.skill.id === 'rail_dash') {
    const k = SKILLS.railDash;
    const ux = Math.cos(p.aim), uy = Math.sin(p.aim);
    const room = (pos, u, lo, hi) => (u > 0 ? (hi - pos) / u : u < 0 ? (lo - pos) / u : Infinity);
    const len = Math.min(k.length, room(p.x, ux, p.r, W - p.r), room(p.y, uy, p.r, H - p.r));
    if (len < k.minLength) {
      p.skillCd = 0.3; g.stats.skillUses--; say(g, 'No room to lay a rail here!');
      return;
    }
    g.rails.push({ x1: p.x, y1: p.y, x2: p.x + ux * len, y2: p.y + uy * len, age: 0, build: k.build, life: 2.2 });
    p.dash = { ux, uy, len, moved: 0, delay: k.build, hit: new Set() };
  } else if (c.skill.id === 'wave_burst') {
    const k = SKILLS.waveBurst;
    for (let w = 0; w < k.waves; w++) {
      g.timers.push({ at: g.t + w * k.interval, fn: () => {
        for (let i = 0; i < k.perWave; i++) fire(g, p.aim + (i - 2) * 0.28, c.stats.damage * 1.2 * dm, 650, 0.9, { color: '#c9b8ff', r: 5 });
      } });
    }
    say(g, 'Barrage! 10 waves of bullets.');
  } else if (c.skill.id === 'explosive_round') {
    p.blastReady = true;
    say(g, 'Explosive round loaded! Your next shot explodes on impact.');
  } else if (c.skill.id === 'haste_double') {
    p.hasteT = SKILLS.haste.time;
    say(g, 'Overdrive! Double attack speed and double bullets for 8s.');
  } else if (c.skill.id === 'lock_barrage') {
    const k = SKILLS.lockBarrage;
    const targets = g.enemies.filter((e) => {
      if (e.dead || Math.hypot(e.x - p.x, e.y - p.y) > k.range + e.r) return false;
      let da = Math.atan2(e.y - p.y, e.x - p.x) - p.aim;
      da = Math.atan2(Math.sin(da), Math.cos(da));
      return Math.abs(da) <= k.half;
    });
    g.effects.push({ fan: true, x: p.x, y: p.y, ang: p.aim, range: k.range, half: k.half, life: 0.9, max: 0.9 });
    if (!targets.length) {
      p.skillCd = 0.3; g.stats.skillUses--; say(g, 'No enemies in the fan area!');
      return;
    }
    targets.forEach((e) => { e.lockT = k.lockTime; });
    for (let i = 0; i < k.bullets; i++) {
      g.timers.push({ at: g.t + 0.15 + i * k.interval, fn: () => {
        const alive = targets.filter((t) => !t.dead);
        if (!alive.length) return;
        const t = alive[i % alive.length];
        t.lockT = k.lockTime;
        fire(g, Math.atan2(t.y - p.y, t.x - p.x), c.stats.damage * 1.5 * dm, 820, 1.0, { color: '#ff9ecb', r: 5 });
      } });
    }
    say(g, `Locked on ${targets.length} enem${targets.length === 1 ? 'y' : 'ies'}!`);
  } else if (c.skill.id === 'laser') {
    g.beams.push({ x: p.x, y: p.y, ang: p.aim, charge: 0.35, life: 0.25, fired: false, dmg: 60 * dm });
  }
}

function applyBuff(g, type, x, y) {
  const p = g.player;
  g.stats.pickups[type] = (g.stats.pickups[type] || 0) + 1;
  say(g, `${BUFFS[type].name}: ${BUFFS[type].desc}`);
  if (type === 'damage') p.buffs.damage = BUFFS.damage.duration;
  if (type === 'healing') p.buffs.healing = BUFFS.healing.duration;
  if (type === 'invincible') p.buffs.invincible = BUFFS.invincible.duration;
  if (type === 'shield') { p.shield = BUFFS.shield.amount; p.buffs.shield = BUFFS.shield.duration; }
  if (type === 'curse') p.buffs.curse = BUFFS.curse.duration;
  if (type === 'lightning') g.strikes.push({ x, y, t: BUFFS.lightning.delay, max: BUFFS.lightning.delay });
}

export function update(g, dt) {
  g.t += dt;
  const p = g.player, s = g.character.stats, ct = g.controls, k = g.keys;

  g.timers.forEach((t) => { if (g.t >= t.at) { t.done = true; t.fn(); } });
  g.timers = g.timers.filter((t) => !t.done);

  Object.keys(p.buffs).forEach((key) => {
    p.buffs[key] -= dt;
    if (p.buffs[key] <= 0) { delete p.buffs[key]; if (key === 'shield') p.shield = 0; }
  });
  if (p.buffs.healing) p.hp = Math.min(p.maxHp, p.hp + BUFFS.healing.hpPerSecond * dt);
  p.slowT = Math.max(0, p.slowT - dt); p.skillCd = Math.max(0, p.skillCd - dt);
  p.lifestealT = Math.max(0, p.lifestealT - dt);
  p.hasteT = Math.max(0, p.hasteT - dt);
  p.shotgunT = Math.max(0, p.shotgunT - dt);
  if (p.shotgunT <= 0) p.skillShield = 0;
  g.zones.forEach((z) => { z.life -= dt; });
  g.zones = g.zones.filter((z) => z.life > 0);
  g.rails.forEach((r) => { r.age += dt; });
  g.rails = g.rails.filter((r) => r.age < r.life);
  p.fireCd -= dt; p.hurt = Math.max(0, p.hurt - dt);
  if (g.toast) { g.toast.t -= dt; if (g.toast.t <= 0) g.toast = null; }

  if (p.dash) {
    const d = p.dash;
    if (d.delay > 0) d.delay -= dt;
    else {
      const step = Math.min(SKILLS.railDash.speed * dt, d.len - d.moved);
      const n = Math.max(1, Math.ceil(step / 10));
      for (let i = 0; i < n; i++) {
        p.x = clamp(p.x + (d.ux * step) / n, p.r, W - p.r); p.y = clamp(p.y + (d.uy * step) / n, p.r, H - p.r);
        g.enemies.forEach((e) => {
          if (e.dead || d.hit.has(e) || Math.hypot(e.x - p.x, e.y - p.y) > p.r + e.r + 10) return;
          d.hit.add(e); knockEnemy(g, e, d.ux, d.uy);
        });
      }
      d.moved += step; g.stats.moved += step;
      if (d.moved >= d.len - 0.5) p.dash = null;
    }
  }

  const dx = (k.has(ct.moveRight) ? 1 : 0) - (k.has(ct.moveLeft) ? 1 : 0);
  const dy = (k.has(ct.moveDown) ? 1 : 0) - (k.has(ct.moveUp) ? 1 : 0);
  if ((dx || dy) && !p.dash) {
    const sprint = k.has(ct.sprint);
    const len = Math.hypot(dx, dy);
    const sp = s.speed * (sprint ? 1.7 : 1) * (p.slowT > 0 ? SKILLS.shieldShotgun.slow : 1);
    const mx = (dx / len) * sp * dt, my = (dy / len) * sp * dt;
    p.x = clamp(p.x + mx, p.r, W - p.r); p.y = clamp(p.y + my, p.r, H - p.r);
    const d = Math.hypot(mx, my);
    g.stats.moved += d; if (sprint) g.stats.sprinted += d;
  }
  p.aim = Math.atan2(g.mouse.y - p.y, g.mouse.x - p.x);

  if (p.reloadT > 0) { p.reloadT -= dt; if (p.reloadT <= 0) { p.ammo = s.ammo; g.stats.reloads++; } }
  if (k.has(ct.fire) && p.fireCd <= 0 && p.reloadT <= 0 && (p.ammo > 0 || g.flags.infiniteAmmo)) shoot(g);
  if (k.has(ct.skill)) castSkill(g);

  g.waypoints = g.waypoints.filter((w) => {
    if (Math.hypot(w.x - p.x, w.y - p.y) < 34) { g.stats.waypoints++; return false; }
    return true;
  });

  g.bullets.forEach((b) => {
    b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
    if (b.x < 0 || b.x > W || b.y < 0 || b.y > H) b.life = 0;
    for (const e of g.enemies) {
      if (!e.dead && b.life > 0 && Math.hypot(e.x - b.x, e.y - b.y) < e.r + b.r) {
        if (b.blast) blastAt(g, e.x, e.y, b.dmg * SKILLS.explosiveRound.mult); else hurtEnemy(g, e, b.dmg);
        b.life = 0;
      }
    }
  });
  g.bullets = g.bullets.filter((b) => b.life > 0);

  g.beams.forEach((b) => {
    if (b.charge > 0) { b.charge -= dt; return; }
    if (!b.fired) {
      b.fired = true;
      const ux = Math.cos(b.ang), uy = Math.sin(b.ang);
      g.enemies.forEach((e) => {
        const rx = e.x - b.x, ry = e.y - b.y;
        const proj = rx * ux + ry * uy, perp = Math.abs(rx * uy - ry * ux);
        if (proj > 0 && perp < e.r + SKILLS.laser.halfWidth) hurtEnemy(g, e, b.dmg);
      });
    }
    b.life -= dt;
  });
  g.beams = g.beams.filter((b) => b.life > 0);

  g.enemies.forEach((e) => {
    e.flash = Math.max(0, e.flash - dt); e.cd -= dt; e.lockT = Math.max(0, e.lockT - dt);
    if (e.dummy) return;
    if (e.kx || e.ky) {
      e.x = clamp(e.x + e.kx * dt, e.r, W - e.r); e.y = clamp(e.y + e.ky * dt, e.r, H - e.r);
      const f = Math.max(0, 1 - 7 * dt); e.kx *= f; e.ky *= f;
      if (Math.abs(e.kx) < 5 && Math.abs(e.ky) < 5) { e.kx = 0; e.ky = 0; }
    }
    if (e.stun > 0) { e.stun -= dt; return; }
    const a = Math.atan2(p.y - e.y, p.x - e.x);
    e.x += Math.cos(a) * e.speed * dt; e.y += Math.sin(a) * e.speed * dt;
    if (Math.hypot(p.x - e.x, p.y - e.y) < p.r + e.r && e.cd <= 0) { damagePlayer(g, e.dmg); e.cd = 0.8; }
  });
  g.enemies = g.enemies.filter((e) => !e.dead);

  g.pickups = g.pickups.filter((pk) => {
    if (Math.hypot(pk.x - p.x, pk.y - p.y) < p.r + 16) { applyBuff(g, pk.type, pk.x, pk.y); return false; }
    return true;
  });

  g.strikes.forEach((st) => {
    st.t -= dt;
    if (st.t > 0) return;
    st.done = true;
    const r = BUFFS.lightning.radius, d = BUFFS.lightning.damage;
    g.enemies.forEach((e) => { if (Math.hypot(e.x - st.x, e.y - st.y) < r + e.r) hurtEnemy(g, e, d, { steal: false }); });
    if (Math.hypot(p.x - st.x, p.y - st.y) < r + p.r) damagePlayer(g, d);
    explode(g, st.x, st.y, '#9d86ff');
    g.effects.push({ flash: true, life: 0.15, max: 0.15 });
  });
  g.strikes = g.strikes.filter((s2) => !s2.done);

  if (g.wave.active) {
    if (g.enemies.length === 0 && !g.wave.spawning) {
      if (g.wave.n > 0) g.stats.wavesCleared++;
      g.wave.n++; g.wave.spawning = true; g.wave.delay = 1.5;
    }
    if (g.wave.spawning) {
      g.wave.delay -= dt;
      if (g.wave.delay <= 0) { g.wave.spawning = false; for (let i = 0; i < 2 + g.wave.n * 2; i++) spawnEnemy(g, { hp: 30 + g.wave.n * 10, speed: 55 + g.wave.n * 6 }); }
    }
  }

  g.effects.forEach((e) => { e.life -= dt; if (e.vx !== undefined) { e.x += e.vx * dt; e.y += e.vy * dt; } });
  g.effects = g.effects.filter((e) => e.life > 0);
}

export function loadBuffImages() {
  const imgs = {};
  Object.values(BUFFS).forEach((b) => {
    const img = new Image();
    img.src = `${BUFF_ICON_BASE}/${b.icon}`;
    imgs[b.id] = img;
  });
  return imgs;
}

// Arena floor drawn from a map theme (see data/maps.js): gradient + a repeating pattern.
const DEFAULT_MAP = { sky: ['#e6f4ff', '#b8d6f0'], line: 'rgba(255,255,255,.55)', pattern: 'grid' };
function drawMap(ctx, map) {
  const m = map || DEFAULT_MAP, size = m.cell || 60;
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, m.sky[0]); grad.addColorStop(1, m.sky[1]);
  ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);

  if (m.pattern === 'checker') {
    ctx.fillStyle = m.fill || 'rgba(255,255,255,.12)';
    for (let x = 0; x < W; x += size) for (let y = 0; y < H; y += size) if (((x + y) / size) % 2 === 0) ctx.fillRect(x, y, size, size);
  }
  ctx.strokeStyle = m.line; ctx.fillStyle = m.line; ctx.lineWidth = 1;
  if (m.pattern === 'diagonal') {
    for (let d = -H; d <= W; d += size) { ctx.beginPath(); ctx.moveTo(d, 0); ctx.lineTo(d + H, H); ctx.stroke(); }
  } else if (m.pattern === 'dots') {
    for (let x = size / 2; x < W; x += size) for (let y = size / 2; y < H; y += size) { ctx.beginPath(); ctx.arc(x, y, 3, 0, 7); ctx.fill(); }
  } else { // grid + checker both draw grid lines
    for (let x = 0; x <= W; x += size) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y <= H; y += size) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  }
}

function bar(ctx, x, y, w, h, ratio, color, bg = 'rgba(0,0,0,.35)') {
  ctx.fillStyle = bg; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = color; ctx.fillRect(x, y, w * clamp(ratio, 0, 1), h);
}

export function draw(ctx, g, imgs) {
  const p = g.player, c = g.character;
  drawMap(ctx, g.map);

  // Kei's pink area
  g.zones.forEach((z) => {
    const fade = Math.min(1, z.life / 1.0), pulse = 1 + Math.sin(g.t * 5) * 0.03;
    const gr = ctx.createRadialGradient(z.x, z.y, 10, z.x, z.y, z.r * pulse);
    gr.addColorStop(0, `rgba(255,111,181,${0.38 * fade})`); gr.addColorStop(1, `rgba(255,111,181,${0.14 * fade})`);
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(z.x, z.y, z.r * pulse, 0, 7); ctx.fill();
    ctx.strokeStyle = `rgba(255,79,163,${0.9 * fade})`; ctx.lineWidth = 3; ctx.setLineDash([10, 6]);
    ctx.beginPath(); ctx.arc(z.x, z.y, z.r * pulse, 0, 7); ctx.stroke(); ctx.setLineDash([]);
  });

  // Aoba's railway: two steel rails with wooden sleepers, laid from start to end
  g.rails.forEach((r) => {
    const prog = Math.min(1, r.age / Math.max(0.01, r.build)), fade = Math.min(1, (r.life - r.age) / 0.6);
    const len = Math.hypot(r.x2 - r.x1, r.y2 - r.y1), ang = Math.atan2(r.y2 - r.y1, r.x2 - r.x1);
    const nx = -Math.sin(ang), ny = Math.cos(ang), L = len * prog;
    ctx.globalAlpha = fade; ctx.lineCap = 'butt';
    ctx.strokeStyle = '#8a5a34'; ctx.lineWidth = 5;
    for (let d = 0; d <= L; d += 22) {
      const cx = r.x1 + Math.cos(ang) * d, cy = r.y1 + Math.sin(ang) * d;
      ctx.beginPath(); ctx.moveTo(cx - nx * 13, cy - ny * 13); ctx.lineTo(cx + nx * 13, cy + ny * 13); ctx.stroke();
    }
    ctx.strokeStyle = '#cfd8e0'; ctx.lineWidth = 3;
    [-8, 8].forEach((o) => {
      ctx.beginPath(); ctx.moveTo(r.x1 + nx * o, r.y1 + ny * o);
      ctx.lineTo(r.x1 + Math.cos(ang) * L + nx * o, r.y1 + Math.sin(ang) * L + ny * o); ctx.stroke();
    });
    ctx.globalAlpha = 1;
  });

  g.waypoints.forEach((w) => {
    ctx.strokeStyle = '#2d8cff'; ctx.lineWidth = 3; ctx.setLineDash([6, 5]);
    ctx.beginPath(); ctx.arc(w.x, w.y, 28 + Math.sin(g.t * 4) * 3, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(45,140,255,.25)'; ctx.beginPath(); ctx.arc(w.x, w.y, 24, 0, 7); ctx.fill();
  });

  g.strikes.forEach((st) => {
    const r = BUFFS.lightning.radius, pr = 1 - st.t / st.max;
    ctx.fillStyle = `rgba(122,92,255,${0.12 + pr * 0.25})`; ctx.beginPath(); ctx.arc(st.x, st.y, r, 0, 7); ctx.fill();
    ctx.strokeStyle = '#7a5cff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(st.x, st.y, r * pr, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.arc(st.x, st.y, r, 0, 7); ctx.stroke();
  });

  g.pickups.forEach((pk) => {
    const b = BUFFS[pk.type], y = pk.y + Math.sin(g.t * 3 + pk.bob) * 4, img = imgs[pk.type];
    ctx.fillStyle = 'rgba(0,0,0,.15)'; ctx.beginPath(); ctx.ellipse(pk.x, pk.y + 20, 14, 5, 0, 0, 7); ctx.fill();
    if (img && img.complete && img.naturalWidth > 0) ctx.drawImage(img, pk.x - 24, y - 24, 48, 48);
    else {
      ctx.fillStyle = b.color; ctx.strokeStyle = '#333'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(pk.x, y, 16, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = b.color === '#ffffff' || b.color === '#ffd23f' ? '#333' : '#fff';
      ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(b.glyph, pk.x, y + 1);
    }
  });

  g.enemies.forEach((e) => {
    ctx.fillStyle = e.flash > 0 ? '#fff' : e.dummy ? '#c9a66b' : '#d94452';
    ctx.strokeStyle = '#3a1a1a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, 7); ctx.fill(); ctx.stroke();
    if (e.dummy) { ctx.strokeStyle = '#fff'; ctx.beginPath(); ctx.arc(e.x, e.y, 7, 0, 7); ctx.stroke(); }
    bar(ctx, e.x - 16, e.y - e.r - 10, 32, 4, e.hp / e.maxHp, '#ff5a5a');
    if (e.lockT > 0) { // Momoi's lock-on reticle
      const rr = e.r + 8 + Math.sin(g.t * 12) * 2;
      ctx.strokeStyle = '#ff4fa3'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(e.x, e.y, rr, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(e.x - rr - 5, e.y); ctx.lineTo(e.x - rr + 6, e.y); ctx.moveTo(e.x + rr - 6, e.y); ctx.lineTo(e.x + rr + 5, e.y);
      ctx.moveTo(e.x, e.y - rr - 5); ctx.lineTo(e.x, e.y - rr + 6); ctx.moveTo(e.x, e.y + rr - 6); ctx.lineTo(e.x, e.y + rr + 5); ctx.stroke();
    }
  });

  g.beams.forEach((b) => {
    const ex = b.x + Math.cos(b.ang) * 1400, ey = b.y + Math.sin(b.ang) * 1400;
    ctx.lineCap = 'round';
    if (b.charge > 0) { ctx.strokeStyle = 'rgba(77,124,255,.45)'; ctx.lineWidth = SKILLS.laser.halfWidth * 2; ctx.setLineDash([8, 8]); }
    else { ctx.strokeStyle = '#4d7cff'; ctx.lineWidth = (10 + b.life * 40) * 1.3; ctx.setLineDash([]); ctx.shadowColor = '#7fe8ff'; ctx.shadowBlur = 20; }
    ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(ex, ey); ctx.stroke();
    if (b.charge <= 0) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.stroke(); }
    ctx.shadowBlur = 0; ctx.setLineDash([]);
  });

  if (p.buffs.invincible) { ctx.fillStyle = 'rgba(255,210,63,.35)'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 12, 0, 7); ctx.fill(); }
  if (p.buffs.damage) { ctx.strokeStyle = '#ff5a4d'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 6, 0, 7); ctx.stroke(); }
  if (p.buffs.curse) { ctx.strokeStyle = '#b23ad1'; ctx.lineWidth = 3; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 9, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
  if (p.buffs.healing) { ctx.strokeStyle = '#4cd964'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 4 + ((g.t * 14) % 8), 0, 7); ctx.stroke(); }
  if (p.lifestealT > 0) {
    const pu = 4 + Math.sin(g.t * 8) * 2;
    ctx.fillStyle = 'rgba(255,59,92,.22)'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 10 + pu, 0, 7); ctx.fill();
    ctx.strokeStyle = '#ff3b5c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 10 + pu, 0, 7); ctx.stroke();
  }
  if (p.dash) { ctx.fillStyle = 'rgba(79,184,165,.35)'; ctx.beginPath(); ctx.arc(p.x - p.dash.ux * 14, p.y - p.dash.uy * 14, p.r + 8, 0, 7); ctx.fill(); }
  ctx.strokeStyle = '#2b2b3a'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + Math.cos(p.aim) * 28, p.y + Math.sin(p.aim) * 28); ctx.stroke();
  ctx.fillStyle = p.hurt > 0 ? '#fff' : c.color; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(c.name[0], p.x, p.y + 1);
  if (p.skillShield > 0) {
    const sa = Math.min(1, p.shotgunT / 0.8) * (0.55 + 0.45 * (p.skillShield / SKILLS.shieldShotgun.shield));
    ctx.fillStyle = `rgba(127,232,255,${0.2 * sa})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 16, 0, 7); ctx.fill();
    ctx.strokeStyle = `rgba(127,232,255,${sa})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 16, 0, 7); ctx.stroke();
  }
  bar(ctx, p.x - 22, p.y - p.r - 14, 44, 6, p.hp / p.maxHp, '#4cd964');
  if (p.skillShield > 0) bar(ctx, p.x - 22, p.y - p.r - 30, 44, 5, p.skillShield / SKILLS.shieldShotgun.shield, '#7fe8ff');
  if (p.shield > 0) bar(ctx, p.x - 22, p.y - p.r - 22, 44, 5, p.shield / BUFFS.shield.amount, '#ffffff');
  if (p.reloadT > 0) bar(ctx, p.x - 22, p.y + p.r + 8, 44, 4, 1 - p.reloadT / c.stats.reload, '#ffd23f');
  else if (p.ammo === 0 && !g.flags.infiniteAmmo) {
    ctx.fillStyle = '#d94452'; ctx.font = 'bold 13px sans-serif'; ctx.fillText(`RELOAD! (${g.labels.reload})`, p.x, p.y + p.r + 16);
  }

  g.bullets.forEach((b) => { ctx.fillStyle = b.color; ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.fill(); ctx.stroke(); });

  g.effects.forEach((e) => {
    const a = e.life / e.max;
    if (e.flash) { ctx.fillStyle = `rgba(255,255,255,${a * 0.8})`; ctx.fillRect(0, 0, W, H); return; }
    if (e.fan) {
      ctx.globalAlpha = a * 0.45; ctx.fillStyle = '#ff9ecb';
      ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.arc(e.x, e.y, e.range, e.ang - e.half, e.ang + e.half); ctx.closePath(); ctx.fill();
      ctx.globalAlpha = a; ctx.strokeStyle = '#ff4fa3'; ctx.lineWidth = 2; ctx.stroke(); ctx.globalAlpha = 1; return;
    }
    if (e.glow) {
      const gr = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, e.r);
      gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.4, e.color); gr.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.globalAlpha = a * 0.9; ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, 7); ctx.fill(); ctx.globalAlpha = 1; return;
    }
    if (e.smoke) { ctx.globalAlpha = a * 0.35; ctx.fillStyle = e.color; ctx.beginPath(); ctx.arc(e.x, e.y, e.r * (2 - a), 0, 7); ctx.fill(); ctx.globalAlpha = 1; return; }
    if (e.ring) { ctx.strokeStyle = e.color; ctx.globalAlpha = a; ctx.lineWidth = e.thin ? 2 : 4; ctx.beginPath(); ctx.arc(e.x, e.y, e.r * (1 - a), 0, 7); ctx.stroke(); ctx.globalAlpha = 1; return; }
    ctx.globalAlpha = a; ctx.fillStyle = e.color; ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
  });

  ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  ctx.fillStyle = 'rgba(15,30,60,.75)'; ctx.fillRect(10, H - 70, 250, 60);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 15px sans-serif';
  ctx.fillText(`${c.name}   HP ${Math.ceil(p.hp)}/${p.maxHp}`, 20, H - 62);
  ctx.fillText(`Ammo ${g.flags.infiniteAmmo ? '∞' : p.ammo}/${c.stats.ammo}`, 20, H - 42);
  const ready = p.skillCd <= 0;
  ctx.fillStyle = ready ? '#7fe8ff' : '#aab';
  ctx.fillText(`Skill [${g.labels.skill}]: ${ready ? 'READY' : p.skillCd.toFixed(1) + 's'}`, 110, H - 42);
  let by = 12;
  Object.keys(p.buffs).forEach((key) => {
    ctx.fillStyle = 'rgba(15,30,60,.75)'; ctx.fillRect(W - 210, by, 200, 24);
    ctx.fillStyle = BUFFS[key].color; ctx.fillRect(W - 210, by, 6, 24);
    ctx.fillStyle = '#fff'; ctx.font = '13px sans-serif'; ctx.fillText(`${BUFFS[key].name.split(' (')[0]} ${p.buffs[key].toFixed(1)}s`, W - 198, by + 5);
    by += 28;
  });
  const status = [];
  if (p.shotgunT > 0) status.push([`Shield + shotgun ${p.shotgunT.toFixed(1)}s`, '#7fe8ff']);
  if (p.blastReady) status.push(['Explosive round ready', '#ff4fa3']);
  if (p.hasteT > 0) status.push([`Overdrive x2 ${p.hasteT.toFixed(1)}s`, '#ffd23f']);
  if (p.lifestealT > 0) status.push([`Lifesteal +30% ${p.lifestealT.toFixed(1)}s`, '#ff3b5c']);
  if (g.zones[0]) status.push([`Pink area ${g.zones[0].life.toFixed(1)}s${inPinkZone(g) ? ' (inside)' : ''}`, '#ff6fb5']);
  if (p.slowT > 0) status.push([`Slowed ${p.slowT.toFixed(1)}s`, '#9aa7ff']);
  status.forEach(([text, color]) => {
    ctx.fillStyle = 'rgba(15,30,60,.75)'; ctx.fillRect(W - 210, by, 200, 24);
    ctx.fillStyle = color; ctx.fillRect(W - 210, by, 6, 24);
    ctx.fillStyle = '#fff'; ctx.font = '13px sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    ctx.fillText(text, W - 198, by + 5);
    by += 28;
  });
  if (g.wave.active) {
    ctx.font = 'bold 20px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    const label = g.wave.spawning ? `Round ${g.wave.n} incoming...` : `Round ${g.wave.n}`;
    ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(10,25,50,.8)'; ctx.strokeText(label, W / 2, 14);
    ctx.fillStyle = '#fff'; ctx.fillText(label, W / 2, 14);
  }
  if (g.toast) {
    ctx.textAlign = 'center'; ctx.font = 'bold 15px sans-serif';
    const w = ctx.measureText(g.toast.text).width + 28;
    ctx.fillStyle = 'rgba(15,30,60,.85)'; ctx.fillRect(W / 2 - w / 2, 48, w, 32);
    ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle'; ctx.fillText(g.toast.text, W / 2, 64);
  }
}
