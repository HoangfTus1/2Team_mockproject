import { request } from './client.js';

const BY_ROUND = 'sort=wave_reached&order=desc';

export const runsApi = {
  leaderboard: (limit = 5) => request(`/runs/leaderboard?${BY_ROUND}&limit=${limit}`),
  myBest: (token) => request(`/runs/me?${BY_ROUND}&limit=1`, { token }),
};