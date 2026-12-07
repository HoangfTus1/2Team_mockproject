import { BUFFS, BUFF_ICON_BASE } from '../data/buffs.js';
import { DEFAULT_SETTINGS } from '../config/settings.js';
import { bindingLabel } from '../utils/keybinds.js';

export const W = 960;
export const H = 600;
// Uses the same action ids as config/settings.js, plus a fixed `skill` key (not yet in Settings).
export const DEFAULT_CONTROLS = { ...DEFAULT_SETTINGS.controls, skill: 'KeyE' };

const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function createGame({ character, controls = DEFAULT_CONTROLS }) {
  const ct = { ...DEFAULT_CONTROLS, ...controls };
  const g = {
    t: 0, controls: ct, keys: new Set(), mouse: { x: W / 2 + 100, y: H / 2 },
    labels: { skill: bindingLabel(ct.skill), reload: bindingLabel(ct.reload) },
    bullets: [], enemies: [], pickups: [], effects: [], strikes: [], barrels: [], beams: [],
    timers: [], waypoints: [], flags: {}, toast: null, character: null,
    wave: { active: false, n: 0, delay: 0, spawning: false },
    stats: { moved: 0, sprinted: 0, shots: 0, kills: 0, reloads: 0, waypoints: 0, skillUses: 0, wavesCleared: 0, pickups: {}, damageTaken: 0 },
    player: { x: W / 2, y: H / 2, r: 16, aim: 0, fireCd: 0, reloadT: 0, skillCd: 0, slowT: 0, empowered: false, buffs: {}, shield: 0, hp: 100, maxHp: 100, ammo: 0, hurt: 0 },
  };
  setCharacter(g, character);
  return g;
}

export function setCharacter(g, c) {
  g.character = c;
  const p = g.player;
  p.maxHp = c.stats.hp; p.hp = c.stats.hp; p.ammo = c.stats.ammo;
  p.reloadT = 0; p.skillCd = 0; p.empowered = false; p.slowT = 0;
}

const say = (g, text) => { g.toast = { text, t: 2.2 }; };

export function spawnEnemy(g, o = {}) {
  let { x, y } = o;
  if (x === undefined) {
    const side = Math.floor(Math.random() * 4);
    x = side === 0 ? -20 : side === 1 ? W + 20 : rand(40, W - 40);
    y = side === 2 ? -20 : side === 3 ? H + 20 : rand(40, H - 40);
  }
  g.enemies.push({ x, y, r: 14, hp: o.hp || 40, maxHp: o.hp || 40, speed: o.speed ?? 55, dmg: 10, cd: 0, dummy: !!o.dummy, flash: 0 });
}

export function spawnPickup(g, type, x, y) {
  g.pickups.push({ type, x, y, bob: Math.random() * 6 });
}

export function tryReload(g) {
  const p = g.player;
  if (p.reloadT > 0 || p.ammo >= g.character.stats.ammo) return;
  p.reloadT = g.character.stats.reload;
}

function explode(g, x, y, color = '#ff9a3c') {
  g.effects.push({ ring: true, x, y, life: 0.4, max: 0.4, r: 50, color });
  for (let i = 0; i < 16; i++) {
    const a = Math.random() * Math.PI * 2, s = rand(60, 220);
    g.effects.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rand(0.3, 0.6), max: 0.6, r: rand(2, 5), color: i % 2 ? color : '#fff3b0' });
  }
}

function hurtEnemy(g, e, dmg) {
  if (e.dead) return;
  e.hp -= dmg; e.flash = 0.1;
  if (e.hp > 0) return;
  e.dead = true; g.stats.kills++;
  explode(g, e.x, e.y);
  if (e.dummy && g.flags.respawnDummies) g.timers.push({ at: g.t + 1, fn: () => spawnEnemy(g, { dummy: true, x: rand(120, W - 120), y: rand(100, H - 100) }) });
  if (!e.dummy && g.flags.respawnEnemies) g.timers.push({ at: g.t + 2, fn: () => spawnEnemy(g, {}) });
}

function damagePlayer(g, amount) {
  const p = g.player;
  if (p.buffs.invincible) return;
  if (p.buffs.curse) amount *= BUFFS.curse.incomingMultiplier;
  if (p.shield > 0) { const a = Math.min(p.shield, amount); p.shield -= a; amount -= a; }
  if (amount <= 0) return;
  p.hp -= amount; p.hurt = 0.2; g.stats.damageTaken += amount;
  if (p.hp <= 0) { p.hp = p.maxHp; say(g, 'You fainted! HP restored (tutorial only).'); }
}

function fire(g, ang, dmg, spd, life, o = {}) {
  const p = g.player;
  g.bullets.push({ x: p.x + Math.cos(ang) * 20, y: p.y + Math.sin(ang) * 20, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, dmg, life, color: o.color || '#ffffff', r: o.r || 4 });
}

const dmgMult = (g) => (g.player.buffs.damage ? BUFFS.damage.multiplier : 1);

function shoot(g) {
  const p = g.player, s = g.character.stats;
  p.fireCd = 1 / s.fireRate;
  if (!g.flags.infiniteAmmo) p.ammo--;
  g.stats.shots++;
  if (p.empowered) {
    p.empowered = false;
    for (let i = 0; i < 8; i++) fire(g, p.aim + rand(-0.3, 0.3), s.damage * 0.9 * dmgMult(g), rand(520, 680), 0.28, { color: '#ffd27a', r: 3 });
    explode(g, p.x + Math.cos(p.aim) * 24, p.y + Math.sin(p.aim) * 24, '#ffd27a');
  } else {
    fire(g, p.aim, s.damage * dmgMult(g), 760, 1.1);
  }
}

export function castSkill(g) {
  const p = g.player, c = g.character;
  if (p.skillCd > 0) return;
  p.skillCd = c.skill.cooldown * (g.flags.cdScale || 1);
  g.stats.skillUses++;
  const dm = dmgMult(g);
  if (c.skill.id === 'barrel_shotgun') {
    g.barrels.push({ x: p.x + Math.cos(p.aim) * 50, y: p.y + Math.sin(p.aim) * 50, r: 20, life: 6 });
    p.empowered = true; p.slowT = 6;
    say(g, 'Barrel placed! Next shot is a shotgun blast. Slowed for 6s.');
  } else if (c.skill.id === 'wave_burst') {
    for (let w = 0; w < 3; w++) {
      g.timers.push({ at: g.t + w * 0.3, fn: () => {
        for (let i = 0; i < 5; i++) fire(g, p.aim + (i - 2) * 0.28, c.stats.damage * 1.2 * dm, 650, 0.9, { color: '#c9b8ff', r: 5 });
      } });
    }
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
  p.fireCd -= dt; p.hurt = Math.max(0, p.hurt - dt);
  if (g.toast) { g.toast.t -= dt; if (g.toast.t <= 0) g.toast = null; }

  // movement
  const dx = (k.has(ct.moveRight) ? 1 : 0) - (k.has(ct.moveLeft) ? 1 : 0);
  const dy = (k.has(ct.moveDown) ? 1 : 0) - (k.has(ct.moveUp) ? 1 : 0);
  if (dx || dy) {
    const sprint = k.has(ct.sprint);
    const len = Math.hypot(dx, dy);
    const sp = s.speed * (sprint ? 1.7 : 1) * (p.slowT > 0 ? 0.5 : 1);
    const mx = (dx / len) * sp * dt, my = (dy / len) * sp * dt;
    p.x = clamp(p.x + mx, p.r, W - p.r); p.y = clamp(p.y + my, p.r, H - p.r);
    const d = Math.hypot(mx, my);
    g.stats.moved += d; if (sprint) g.stats.sprinted += d;
  }
  p.aim = Math.atan2(g.mouse.y - p.y, g.mouse.x - p.x);

  // reload / fire / skill
  if (p.reloadT > 0) { p.reloadT -= dt; if (p.reloadT <= 0) { p.ammo = s.ammo; g.stats.reloads++; } }
  if (k.has(ct.fire) && p.fireCd <= 0 && p.reloadT <= 0 && (p.ammo > 0 || g.flags.infiniteAmmo)) shoot(g);
  if (k.has(ct.skill)) castSkill(g);

  // waypoints
  g.waypoints = g.waypoints.filter((w) => {
    if (Math.hypot(w.x - p.x, w.y - p.y) < 34) { g.stats.waypoints++; return false; }
    return true;
  });

  // bullets
  g.bullets.forEach((b) => {
    b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
    if (b.x < 0 || b.x > W || b.y < 0 || b.y > H) b.life = 0;
    for (const e of g.enemies) {
      if (!e.dead && b.life > 0 && Math.hypot(e.x - b.x, e.y - b.y) < e.r + b.r) { hurtEnemy(g, e, b.dmg); b.life = 0; }
    }
  });
  g.bullets = g.bullets.filter((b) => b.life > 0);

  // beams
  g.beams.forEach((b) => {
    if (b.charge > 0) { b.charge -= dt; return; }
    if (!b.fired) {
      b.fired = true;
      const ux = Math.cos(b.ang), uy = Math.sin(b.ang);
      g.enemies.forEach((e) => {
        const rx = e.x - b.x, ry = e.y - b.y;
        const proj = rx * ux + ry * uy, perp = Math.abs(rx * uy - ry * ux);
        if (proj > 0 && perp < e.r + 16) hurtEnemy(g, e, b.dmg);
      });
    }
    b.life -= dt;
  });
  g.beams = g.beams.filter((b) => b.life > 0);

  // barrels
  g.barrels.forEach((b) => { b.life -= dt; });
  g.barrels = g.barrels.filter((b) => b.life > 0);

  // enemies
  g.enemies.forEach((e) => {
    e.flash = Math.max(0, e.flash - dt); e.cd -= dt;
    if (e.dummy) return;
    const a = Math.atan2(p.y - e.y, p.x - e.x);
    e.x += Math.cos(a) * e.speed * dt; e.y += Math.sin(a) * e.speed * dt;
    g.barrels.forEach((b) => {
      const d = Math.hypot(e.x - b.x, e.y - b.y);
      if (d < e.r + b.r) { const aa = Math.atan2(e.y - b.y, e.x - b.x); e.x = b.x + Math.cos(aa) * (e.r + b.r); e.y = b.y + Math.sin(aa) * (e.r + b.r); }
    });
    if (Math.hypot(p.x - e.x, p.y - e.y) < p.r + e.r && e.cd <= 0) { damagePlayer(g, e.dmg); e.cd = 0.8; }
  });
  g.enemies = g.enemies.filter((e) => !e.dead);

  // pickups
  g.pickups = g.pickups.filter((pk) => {
    if (Math.hypot(pk.x - p.x, pk.y - p.y) < p.r + 16) { applyBuff(g, pk.type, pk.x, pk.y); return false; }
    return true;
  });

  // lightning strikes
  g.strikes.forEach((st) => {
    st.t -= dt;
    if (st.t > 0) return;
    st.done = true;
    const r = BUFFS.lightning.radius, d = BUFFS.lightning.damage;
    g.enemies.forEach((e) => { if (Math.hypot(e.x - st.x, e.y - st.y) < r + e.r) hurtEnemy(g, e, d); });
    if (Math.hypot(p.x - st.x, p.y - st.y) < r + p.r) damagePlayer(g, d);
    explode(g, st.x, st.y, '#9d86ff');
    g.effects.push({ flash: true, life: 0.15, max: 0.15 });
  });
  g.strikes = g.strikes.filter((s2) => !s2.done);

  // wave mode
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

  // effects
  g.effects.forEach((e) => { e.life -= dt; if (e.vx !== undefined) { e.x += e.vx * dt; e.y += e.vy * dt; } });
  g.effects = g.effects.filter((e) => e.life > 0);
}

/* ---------- rendering ---------- */

export function loadBuffImages() {
  const imgs = {};
  Object.values(BUFFS).forEach((b) => {
    const img = new Image();
    img.src = `${BUFF_ICON_BASE}/${b.icon}`;
    imgs[b.id] = img;
  });
  return imgs;
}

function bar(ctx, x, y, w, h, ratio, color, bg = 'rgba(0,0,0,.35)') {
  ctx.fillStyle = bg; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = color; ctx.fillRect(x, y, w * clamp(ratio, 0, 1), h);
}

export function draw(ctx, g, imgs) {
  const p = g.player, c = g.character;
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#e6f4ff'); grad.addColorStop(1, '#b8d6f0');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1;
  for (let x = 0; x <= W; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let y = 0; y <= H; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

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

  g.barrels.forEach((b) => {
    ctx.fillStyle = '#a0522d'; ctx.strokeStyle = '#5b2d12'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#d9b38c'; ctx.beginPath(); ctx.arc(b.x, b.y, b.r * 0.55, 0, 7); ctx.stroke();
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
  });

  g.beams.forEach((b) => {
    const ex = b.x + Math.cos(b.ang) * 1400, ey = b.y + Math.sin(b.ang) * 1400;
    ctx.lineCap = 'round';
    if (b.charge > 0) { ctx.strokeStyle = 'rgba(77,124,255,.45)'; ctx.lineWidth = 3; ctx.setLineDash([8, 8]); }
    else { ctx.strokeStyle = '#4d7cff'; ctx.lineWidth = 10 + b.life * 40; ctx.setLineDash([]); ctx.shadowColor = '#7fe8ff'; ctx.shadowBlur = 20; }
    ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(ex, ey); ctx.stroke();
    if (b.charge <= 0) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.stroke(); }
    ctx.shadowBlur = 0; ctx.setLineDash([]);
  });

  if (p.buffs.invincible) { ctx.fillStyle = 'rgba(255,210,63,.35)'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 12, 0, 7); ctx.fill(); }
  if (p.buffs.damage) { ctx.strokeStyle = '#ff5a4d'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 6, 0, 7); ctx.stroke(); }
  if (p.buffs.curse) { ctx.strokeStyle = '#b23ad1'; ctx.lineWidth = 3; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 9, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
  if (p.buffs.healing) { ctx.strokeStyle = '#4cd964'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 4 + ((g.t * 14) % 8), 0, 7); ctx.stroke(); }
  ctx.strokeStyle = '#2b2b3a'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + Math.cos(p.aim) * 28, p.y + Math.sin(p.aim) * 28); ctx.stroke();
  ctx.fillStyle = p.hurt > 0 ? '#fff' : c.color; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(c.name[0], p.x, p.y + 1);
  bar(ctx, p.x - 22, p.y - p.r - 14, 44, 6, p.hp / p.maxHp, '#4cd964');
  if (p.shield > 0) bar(ctx, p.x - 22, p.y - p.r - 22, 44, 5, p.shield / BUFFS.shield.amount, '#ffffff');
  if (p.reloadT > 0) bar(ctx, p.x - 22, p.y + p.r + 8, 44, 4, 1 - p.reloadT / c.stats.reload, '#ffd23f');
  else if (p.ammo === 0 && !g.flags.infiniteAmmo) {
    ctx.fillStyle = '#d94452'; ctx.font = 'bold 13px sans-serif'; ctx.fillText(`RELOAD! (${g.labels.reload})`, p.x, p.y + p.r + 16);
  }

  g.bullets.forEach((b) => { ctx.fillStyle = b.color; ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.fill(); ctx.stroke(); });

  g.effects.forEach((e) => {
    const a = e.life / e.max;
    if (e.flash) { ctx.fillStyle = `rgba(255,255,255,${a * 0.8})`; ctx.fillRect(0, 0, W, H); return; }
    if (e.ring) { ctx.strokeStyle = e.color; ctx.globalAlpha = a; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(e.x, e.y, e.r * (1 - a), 0, 7); ctx.stroke(); ctx.globalAlpha = 1; return; }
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
  if (p.slowT > 0) { ctx.fillStyle = '#12306b'; ctx.fillText(`Slowed ${p.slowT.toFixed(1)}s`, W - 198, by + 4); }
  if (g.wave.active) { ctx.fillStyle = '#12306b'; ctx.font = 'bold 20px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(g.wave.spawning ? `Round ${g.wave.n} incoming...` : `Round ${g.wave.n}`, W / 2, 14); }
  if (g.toast) {
    ctx.textAlign = 'center'; ctx.font = 'bold 15px sans-serif';
    const w = ctx.measureText(g.toast.text).width + 28;
    ctx.fillStyle = 'rgba(15,30,60,.85)'; ctx.fillRect(W / 2 - w / 2, 48, w, 32);
    ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle'; ctx.fillText(g.toast.text, W / 2, 64);
  }
}
