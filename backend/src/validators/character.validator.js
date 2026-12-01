const { z } = require('zod');

const ROLES = ['Attacker', 'Tanker', 'Healer', 'Supporter'];
const WEAPONS = ['AR', 'SMG', 'SG', 'SR', 'MG', 'HG', 'GL', 'RL', 'RG', 'MT', 'FT'];
const ATTACKS = ['Explosive', 'Piercing', 'Mystic', 'Sonic'];

const id = z.object({ id: z.coerce.number().int().positive() });

const body = z.object({
  name: z.string().trim().min(1).max(50),
  school_id: z.coerce.number().int().positive(),
  role: z.enum(ROLES),
  weapon_type: z.enum(WEAPONS),
  attack_type: z.enum(ATTACKS),
  base_hp: z.coerce.number().int().min(1).max(100000),
  base_attack: z.coerce.number().int().min(1).max(100000),
  move_speed: z.coerce.number().min(0.1).max(20),
  description: z.string().trim().max(1000).nullable().optional(),
  image_url: z.string().trim().url().max(500).nullable().optional(),
});

const list = z.object({
  search: z.string().trim().max(100).optional(),
  school_id: z.coerce.number().int().positive().optional(),
  role: z.enum(ROLES).optional(),
  weapon_type: z.enum(WEAPONS).optional(),
  sort: z.enum(['name', 'base_hp', 'base_attack', 'move_speed', 'created_at']).default('name'),
  order: z.enum(['asc', 'desc']).default('asc'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});

module.exports = { id, body, list };
