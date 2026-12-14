export const MAPS = [
  { id: 'training', name: 'Training Grounds', sky: ['#e6f4ff', '#b8d6f0'], line: 'rgba(255,255,255,.55)', pattern: 'grid' },
  { id: 'sunset', name: 'Sunset Plaza', sky: ['#ffe3c2', '#f7a8a0'], line: 'rgba(255,255,255,.5)', fill: 'rgba(255,255,255,.14)', pattern: 'checker' },
  { id: 'garden', name: 'Mint Garden', sky: ['#e4f8e8', '#9fd9b0'], line: 'rgba(255,255,255,.7)', pattern: 'dots' },
  { id: 'desert', name: 'Desert Dunes', sky: ['#fbeec4', '#e6c47a'], line: 'rgba(255,255,255,.4)', pattern: 'diagonal' },
  { id: 'snow', name: 'Snow Field', sky: ['#f4fbff', '#c9e4f2'], line: 'rgba(110,160,205,.4)', pattern: 'dots' },
  { id: 'night', name: 'Night City', sky: ['#1c2a4a', '#0b1224'], line: 'rgba(90,200,255,.28)', pattern: 'grid' },
  { id: 'lab', name: 'Neon Lab', sky: ['#2a1d4e', '#120a2a'], line: 'rgba(190,120,255,.35)', fill: 'rgba(255,255,255,.05)', pattern: 'checker' },
  { id: 'ruins', name: 'Ash Ruins', sky: ['#3a3a44', '#1b1b22'], line: 'rgba(255,160,80,.22)', pattern: 'diagonal' },
];

const KEY = 'horde.selectedMap';
export const getMap = (id) => MAPS.find((m) => m.id === id) || MAPS[0];
export const loadSelectedMapId = () => {
  try { return getMap(localStorage.getItem(KEY)).id; } catch { return MAPS[0].id; }
};
export const saveSelectedMapId = (id) => {
  try { localStorage.setItem(KEY, id); } catch {}
};