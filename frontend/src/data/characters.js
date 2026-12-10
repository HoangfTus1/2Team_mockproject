// Playable students. Images come from public/assets/characters.
//  - icon: face crop (256x256) in public/assets/characters/icons
//  - portrait: full art in public/assets/characters/portraits
// Text uses tokens like {skill} that the UI replaces with the player's real key binds.
const ICONS = '/assets/characters/icons';
const PORTRAITS = '/assets/characters/portraits';

export const CHARACTERS = [
  {
    id: 'hoshino', name: 'Hoshino', dbName: 'Hoshino', title: 'Tank / Close range', color: '#f58fb0',
    icon: `${ICONS}/hoshino.webp`, portrait: `${PORTRAITS}/Hoshino_Portrait.webp`,
    stats: { hp: 160, speed: 140, damage: 12, fireRate: 3, ammo: 10, reload: 1.4 },
    skill: {
      id: 'shield_shotgun', name: 'Terror Shield: Shotgun Stance', cooldown: 14,
      description: 'Raises a shield around her for 6 seconds. The shield absorbs damage, and EVERY attack she makes during this time becomes a shotgun blast (8 pellets). Hoshino moves 50% slower for those 6 seconds.',
      howTo: [
        'Press {skill} to raise the shield.',
        'Hold {fire}: each shot is a close-range shotgun blast for the next 6 seconds.',
        'You are slowed while the shield is up, so let enemies come to you.',
      ],
    },
  },
  {
    id: 'hina', name: 'Hina', dbName: 'Hina', title: 'Fast / Crowd control', color: '#b9a4ff',
    icon: `${ICONS}/hina.webp`, portrait: `${PORTRAITS}/Hina_Portrait_Expression_17.webp`,
    stats: { hp: 110, speed: 170, damage: 10, fireRate: 5, ammo: 24, reload: 1.2 },
    skill: {
      id: 'wave_burst', name: 'Triple Wave Barrage', cooldown: 9,
      description: 'Blasts out 3 waves of bullets in quick succession. Each wave spreads across a wide fan and contains 5 bullets (15 bullets total).',
      howTo: [
        'Aim the cursor at the crowd of enemies.',
        'Press {skill}. The waves fire toward your cursor, so keep aiming.',
        'Best used when enemies are bunched up in front of you.',
      ],
    },
  },
  {
    id: 'arisu', name: 'Arisu', dbName: 'Aris', title: 'Sniper / Piercing', color: '#4d7cff',
    icon: `${ICONS}/arisu.webp`, portrait: `${PORTRAITS}/Arisu_00.webp`,
    stats: { hp: 100, speed: 160, damage: 18, fireRate: 2.5, ammo: 8, reload: 1.6 },
    skill: {
      id: 'laser', name: 'Light Burst Laser', cooldown: 10,
      description: 'Charges briefly, then fires a straight laser that pierces EVERY enemy on its path for heavy damage.',
      howTo: [
        'Line up as many enemies as possible in a straight line.',
        'Press {skill}. The beam locks to your aim direction after a short charge (0.35s).',
        'You can keep moving while it charges.',
      ],
    },
  },
  {
    id: 'tsurugi', name: 'Tsurugi', dbName: 'Tsurugi', title: 'Bruiser / Lifesteal', color: '#c2334d',
    icon: `${ICONS}/tsurugi.webp`, portrait: `${PORTRAITS}/Tsurugi_00.webp`,
    stats: { hp: 140, speed: 155, damage: 14, fireRate: 4, ammo: 18, reload: 1.5 },
    skill: {
      id: 'lifesteal', name: 'Bloodlust', cooldown: 16,
      description: 'Gains +30% lifesteal for 10 seconds. Every point of damage she deals (bullets, skills, anything) heals her for 30% of that damage.',
      howTo: [
        'Press {skill} when you are about to fight a crowd.',
        'Keep hitting enemies for 10 seconds to heal. A red aura shows it is active.',
        'Best used with low HP and many enemies nearby.',
      ],
    },
  },
  {
    id: 'aoba', name: 'Aoba', dbName: 'Aoba', title: 'Rusher / Knockback', color: '#4fb8a5',
    icon: `${ICONS}/aoba.webp`, portrait: `${PORTRAITS}/Aoba_Portrait.webp`,
    stats: { hp: 115, speed: 175, damage: 9, fireRate: 6, ammo: 28, reload: 1.3 },
    skill: {
      id: 'rail_dash', name: 'Express Line', cooldown: 10,
      description: 'Lays a straight railway in front of her, then dashes along it at high speed. Every enemy in her way is hit, thrown aside and stunned. She cannot be hurt while dashing.',
      howTo: [
        'Aim the cursor in the direction you want to go.',
        'Press {skill}. The rail is laid and Aoba dashes along it (about 420 px, shorter near walls).',
        'Use it to escape a crowd or to clear a path.',
      ],
    },
  },
  {
    id: 'kei', name: 'Kei', dbName: 'Kei', title: 'Support / Critical zone', color: '#ff6fb5',
    icon: `${ICONS}/kei.webp`, portrait: `${PORTRAITS}/Kei_Portrait.webp`,
    stats: { hp: 130, speed: 150, damage: 13, fireRate: 3.5, ammo: 16, reload: 1.6 },
    skill: {
      id: 'pink_zone', name: 'Pink Field', cooldown: 14,
      description: 'Creates a pink area under her feet that lasts 8 seconds. While Kei stands inside it, each of her attacks has a 10% chance to deal 100% more damage.',
      howTo: [
        'Press {skill} to drop the pink area where you stand.',
        'Stay inside the area and keep firing: lucky shots turn pink and hit for double damage.',
        'The area does not follow you, so fight around it.',
      ],
    },
  },
];

export const STAT_MAX = { hp: 180, speed: 190, damage: 20, fireRate: 6, ammo: 30 };
export const getCharacter = (id) => CHARACTERS.find((c) => c.id === id) || CHARACTERS[0];

const KEY = 'horde.selectedCharacter';
export const loadSelectedCharacterId = () => {
  try { return localStorage.getItem(KEY) || CHARACTERS[0].id; } catch { return CHARACTERS[0].id; }
};
export const saveSelectedCharacterId = (id) => {
  try { localStorage.setItem(KEY, id); } catch { /* ignore */ }
};
