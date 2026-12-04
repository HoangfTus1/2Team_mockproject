import { CONTROL_ACTIONS, DEFAULT_SETTINGS, MUSIC_TRACKS, VOLUME_CHANNELS } from '../config/settings.js';

const keyFor = (owner) => `horde.settings.${owner}`;
const isBinding = (v) => typeof v === 'string' && /^[A-Za-z0-9]{1,30}$/.test(v);
const clamp = (v, fallback) => (Number.isFinite(v) ? Math.min(100, Math.max(0, Math.round(v))) : fallback);

function sanitize(raw) {
  const controls = Object.fromEntries(
    CONTROL_ACTIONS.map(({ id }) => [id, isBinding(raw?.controls?.[id]) ? raw.controls[id] : DEFAULT_SETTINGS.controls[id]])
  );
  const volume = Object.fromEntries(
    VOLUME_CHANNELS.map(({ id }) => [id, clamp(raw?.volume?.[id], DEFAULT_SETTINGS.volume[id])])
  );
  return {
    controls,
    volume,
    musicEnabled: typeof raw?.musicEnabled === 'boolean' ? raw.musicEnabled : DEFAULT_SETTINGS.musicEnabled,
    trackId: MUSIC_TRACKS.some((t) => t.id === raw?.trackId) ? raw.trackId : DEFAULT_SETTINGS.trackId,
    backgroundId: typeof raw?.backgroundId === 'string' ? raw.backgroundId : DEFAULT_SETTINGS.backgroundId,
  };
}

export const settingsStorage = {
  load(owner) {
    try {
      return sanitize(JSON.parse(localStorage.getItem(keyFor(owner))));
    } catch {
      return sanitize(null);
    }
  },
  save(owner, settings) {
    try {
      localStorage.setItem(keyFor(owner), JSON.stringify(settings));
      return true;
    } catch {
      return false;
    }
  },
};