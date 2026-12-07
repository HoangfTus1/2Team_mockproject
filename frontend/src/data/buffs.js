// Buff definitions. Icons come from public/assets/models/props.
export const BUFF_ICON_BASE = '/assets/models/props';

export const BUFFS = {
  damage: {
    id: 'damage', name: 'Damage Buff', icon: 'DamageBuff.webp', color: '#ff5a4d', glyph: 'D',
    duration: 10, multiplier: 2, good: true,
    desc: 'Your damage is doubled for 10 seconds.',
  },
  healing: {
    id: 'healing', name: 'Healing Buff', icon: 'HealingBuff.webp', color: '#4cd964', glyph: '+',
    duration: 10, hpPerSecond: 5, good: true,
    desc: 'Heals 5 HP every second for 10 seconds.',
  },
  invincible: {
    id: 'invincible', name: 'Invincible Buff', icon: 'InvincibleBuff.webp', color: '#ffd23f', glyph: 'I',
    duration: 5, good: true,
    desc: 'You take no damage for 5 seconds.',
  },
  shield: {
    id: 'shield', name: 'Normal Shield Buff', icon: 'NormalShieldBuff.webp', color: '#ffffff', glyph: 'S',
    duration: 10, amount: 50, good: true,
    desc: 'A white shield bar absorbs damage for 10 seconds.',
  },
  lightning: {
    id: 'lightning', name: 'Dangerous Buff 1 (Lightning)', icon: 'DangerousBuff1.webp', color: '#7a5cff', glyph: '!',
    delay: 1.2, radius: 80, damage: 35, good: false,
    desc: 'Lightning strikes this spot after a short warning. It hurts enemies AND you.',
  },
  curse: {
    id: 'curse', name: 'Dangerous Buff 2 (Vulnerable)', icon: 'DangerousBuff2.webp', color: '#b23ad1', glyph: '!',
    duration: 8, incomingMultiplier: 1.5, good: false,
    desc: 'You take 50% more damage for 8 seconds.',
  },
};
