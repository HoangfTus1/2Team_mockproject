// Arena maps. Pictures come from src/background (same files as the menu backgrounds).
// `dim` darkens the picture so enemies, bullets and skill effects stay easy to see.
import { BACKGROUNDS } from '../config/backgrounds.js';

const pic = (id) => BACKGROUNDS.find((b) => b.id === id)?.url ?? null;

export const MAPS = [
  { id: 'training', name: 'Training Grounds', image: null, dim: 0 },
  { id: 'classroom', name: 'Classroom', image: pic('BG_ClassRoom'), dim: 0.3 },
  { id: 'rooftop', name: 'Rooftop', image: pic('BG_BuildingRooftop'), dim: 0.3 },
  { id: 'downtown', name: 'City Downtown', image: pic('BG_CityDowntown'), dim: 0.35 },
  { id: 'dropship', name: 'Dropship Lobby', image: pic('BG_DropshipLobby'), dim: 0.4 },
  { id: 'gehenna', name: 'Gehenna Campus', image: pic('BG_GehennaCampusOpposite'), dim: 0.35 },
  { id: 'gamedev', name: 'Game Dev Room', image: pic('BG_GameDevRoom'), dim: 0.4 },
  { id: 'iron', name: 'Iron Continent', image: pic('BG_DecagrammatonIronContinent'), dim: 0.4 },
  { id: 'craft', name: 'Craft Chamber', image: pic('BG_CraftChamber'), dim: 0.4 },
  { id: 'committee', name: 'Committee Room', image: pic('BG_CommitteeRoom'), dim: 0.35 },
];

const KEY = 'horde.selectedMap';
export const getMap = (id) => MAPS.find((m) => m.id === id) || MAPS[0];
export const loadSelectedMapId = () => {
  try { return getMap(localStorage.getItem(KEY)).id; } catch { return MAPS[0].id; }
};
export const saveSelectedMapId = (id) => {
  try { localStorage.setItem(KEY, id); } catch { /* ignore */ }
};
