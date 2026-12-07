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
      id: 'barrel_shotgun', name: 'Barrel Shield: Shotgun Blast', cooldown: 12,
      description: 'Deploys a barrel in front of her that blocks enemies for 6 seconds, and empowers her NEXT shot into a shotgun blast (8 pellets). Hoshino moves 50% slower for 6 seconds.',
      howTo: [
        'Press {skill} to place the barrel in the direction you are aiming.',
        'Press {fire} once to fire the shotgun blast at close range.',
        'You are slowed for 6 seconds, so use the barrel as cover.',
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
];

export const STAT_MAX = { hp: 180, speed: 190, damage: 20, fireRate: 6, ammo: 26 };
export const getCharacter = (id) => CHARACTERS.find((c) => c.id === id) || CHARACTERS[0];

const KEY = 'horde.selectedCharacter';
export const loadSelectedCharacterId = () => {
  try { return localStorage.getItem(KEY) || CHARACTERS[0].id; } catch { return CHARACTERS[0].id; }
};
export const saveSelectedCharacterId = (id) => {
  try { localStorage.setItem(KEY, id); } catch { /* ignore */ }
};
