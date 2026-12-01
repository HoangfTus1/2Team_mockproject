const { z } = require('zod');

const id = z.object({ id: z.coerce.number().int().positive() });

const create = z.object({
  character_id: z.coerce.number().int().positive(),
  score: z.coerce.number().int().min(0).max(1_000_000_000),
  wave_reached: z.coerce.number().int().min(1).max(1000),
  enemies_killed: z.coerce.number().int().min(0).max(1_000_000),
  survival_seconds: z.coerce.number().int().min(0).max(86400),
  note: z.string().trim().max(200).nullable().optional(),
});

const update = z.object({ note: z.string().trim().max(200).nullable() });

const SORTS = ['score', 'wave_reached', 'enemies_killed', 'survival_seconds', 'created_at'];
const listBase = {
  character_id: z.coerce.number().int().positive().optional(),
  order: z.enum(['asc', 'desc']).default('desc'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
};
const leaderboard = z.object({ ...listBase, sort: z.enum(SORTS).default('score') });
const mine = z.object({ ...listBase, sort: z.enum(SORTS).default('created_at') });

module.exports = { id, create, update, leaderboard, mine };
