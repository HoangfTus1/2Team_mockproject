import { spawnEnemy, spawnPickup } from '../game/tutorialEngine.js';

const distinct = (g, types) => types.filter((t) => g.stats.pickups[t]).length;

// Text tokens {move} {sprint} {fire} {reload} {skill} are replaced with the player's real key binds.
// Each level: setup(g) prepares the arena, progress(g) returns the current value, target = value to finish.
export const TUTORIAL_LEVELS = [
  {
    id: 1, title: 'Moving Around', feature: 'Movement',
    intro: ['Use {move} to move your student around the arena.', 'Walk into each glowing blue marker to collect it.'],
    objective: 'Reach all 3 blue markers', target: 3, unit: 'markers',
    setup: (g) => { g.waypoints = [{ x: 160, y: 140 }, { x: 800, y: 200 }, { x: 480, y: 480 }]; },
    progress: (g) => g.stats.waypoints,
  },
  {
    id: 2, title: 'Sprinting', feature: 'Sprint',
    intro: ['Hold {sprint} while moving to sprint (70% faster).', 'Sprinting gets you out of danger and across the map quickly.'],
    objective: 'Sprint a total of 1500 distance', target: 1500, unit: 'px',
    setup: () => {},
    progress: (g) => Math.floor(g.stats.sprinted),
  },
  {
    id: 3, title: 'Firing', feature: 'Shooting',
    intro: ['Aim with the mouse. Hold {fire} to fire at the cursor.', 'Ammo is unlimited in this level. Destroy the training dummies.'],
    objective: 'Destroy 3 training dummies', target: 3, unit: 'dummies',
    setup: (g) => {
      g.flags.infiniteAmmo = true;
      [[200, 150], [760, 160], [480, 470]].forEach(([x, y]) => spawnEnemy(g, { dummy: true, x, y }));
    },
    progress: (g) => g.stats.kills,
  },
  {
    id: 4, title: 'Reloading', feature: 'Magazine & Reload',
    intro: ['Each student has a limited magazine. When it is empty you cannot fire.', 'Press {reload} to reload. A yellow bar shows reload progress.', 'You start with only 3 bullets here. Shoot, then reload!'],
    objective: 'Reload your weapon 2 times', target: 2, unit: 'reloads',
    setup: (g) => {
      g.flags.respawnDummies = true; g.player.ammo = 3;
      [[200, 150], [760, 160], [480, 470], [300, 300]].forEach(([x, y]) => spawnEnemy(g, { dummy: true, x, y }));
    },
    progress: (g) => g.stats.reloads,
  },
  {
    id: 5, title: 'Enemies & HP', feature: 'Enemies and your health',
    intro: ['Red enemies chase you and hurt you on contact (10 damage).', 'Watch the green HP bar above your head. Keep moving and shoot them.', 'In the tutorial you are restored if you faint.'],
    objective: 'Defeat 3 enemies', target: 3, unit: 'enemies',
    setup: (g) => { g.flags.infiniteAmmo = true; [[60, 60], [900, 80], [480, 560]].forEach(([x, y]) => spawnEnemy(g, { x, y, speed: 50 })); },
    progress: (g) => g.stats.kills,
  },
  {
    id: 6, title: 'Helpful Buffs I', feature: 'Damage Buff & Healing Buff',
    intro: ['Buff items appear on the field. Walk over them to pick them up.', 'Damage Buff: double damage for 10 seconds.', 'Healing Buff: heals 5 HP every second for 10 seconds.', 'You start with low HP so you can see healing work.'],
    objective: 'Collect the Damage Buff and the Healing Buff', target: 2, unit: 'buffs',
    setup: (g) => {
      g.flags.infiniteAmmo = true; g.player.hp = 40;
      spawnPickup(g, 'damage', 240, 300); spawnPickup(g, 'healing', 720, 300);
      spawnEnemy(g, { dummy: true, x: 480, y: 120, hp: 120 });
    },
    progress: (g) => distinct(g, ['damage', 'healing']),
  },
  {
    id: 7, title: 'Helpful Buffs II', feature: 'Invincible Buff & Shield Buff',
    intro: ['Invincible Buff: take zero damage for 5 seconds.', 'Normal Shield Buff: a white shield bar above your head absorbs damage for 10 seconds.', 'Enemies are chasing you here. Grab the buffs and walk into them!'],
    objective: 'Collect the Invincible Buff and the Shield Buff', target: 2, unit: 'buffs',
    setup: (g) => {
      g.flags.infiniteAmmo = true; g.flags.respawnEnemies = true;
      spawnPickup(g, 'invincible', 200, 300); spawnPickup(g, 'shield', 760, 300);
      spawnEnemy(g, { x: 480, y: 40, speed: 60 }); spawnEnemy(g, { x: 480, y: 560, speed: 60 });
    },
    progress: (g) => distinct(g, ['invincible', 'shield']),
  },
  {
    id: 8, title: 'Dangerous Buffs', feature: 'Lightning & Vulnerable debuffs',
    intro: ['Not every item is good!', 'Dangerous Buff 1: lightning strikes the item spot after a short warning. It damages enemies AND you. Run out of the purple circle!', 'Dangerous Buff 2: you take 50% more damage for 8 seconds.', 'Tip: lure enemies to the lightning spot.'],
    objective: 'Pick up both Dangerous Buffs', target: 2, unit: 'buffs',
    setup: (g) => {
      g.flags.infiniteAmmo = true; g.flags.respawnEnemies = true;
      spawnPickup(g, 'lightning', 250, 300); spawnPickup(g, 'curse', 710, 300);
      spawnEnemy(g, { x: 480, y: 40, speed: 50 }); spawnEnemy(g, { x: 900, y: 500, speed: 50 });
    },
    progress: (g) => distinct(g, ['lightning', 'curse']),
  },
  {
    id: 9, title: 'Student Skills', feature: 'Character skills',
    intro: ['Every student has a unique skill. Press {skill} to use it, then wait for the cooldown.', 'Hoshino: shield + shotgun shots. Hina: 3 waves of 5 bullets. Arisu: piercing laser. Tsurugi: lifesteal. Aoba: rail dash. Kei: pink critical area.', 'Press 1 to 6 to swap student and try every skill. Cooldowns are shortened here.'],
    objective: 'Use skills 3 times and defeat 6 enemies', target: 9, unit: 'points', allowSwap: true,
    setup: (g) => {
      g.flags.infiniteAmmo = true; g.flags.respawnEnemies = true; g.flags.cdScale = 0.35;
      [[700, 120], [760, 200], [820, 280], [740, 380], [680, 480], [860, 450]].forEach(([x, y]) => spawnEnemy(g, { x, y, speed: 35, hp: 50 }));
    },
    progress: (g) => Math.min(3, g.stats.skillUses) + Math.min(6, g.stats.kills),
  },
  {
    id: 10, title: 'Rounds & Game Over', feature: 'Rounds and highscore',
    intro: ['The real game is made of rounds. Every round is stronger than the last.', 'When your HP reaches 0 the game is over, and the highest round you reached is saved and shown on the main menu.', 'Survive and clear 3 rounds. (Tutorial: you will not die.)'],
    objective: 'Clear 3 rounds', target: 3, unit: 'rounds',
    setup: (g) => {
      g.wave.active = true;
      spawnPickup(g, 'healing', 480, 300);
    },
    progress: (g) => g.stats.wavesCleared,
  },
];
