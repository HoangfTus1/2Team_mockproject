import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from './AuthContext.jsx';
import { BACKGROUNDS } from '../config/backgrounds.js';
import { DEFAULT_SETTINGS, MUSIC_TRACKS } from '../config/settings.js';
import { settingsStorage } from '../utils/settingsStorage.js';

const SettingsContext = createContext(null);

export function SettingsProvider({ children }) {
  const { user } = useAuth();
  const owner = user ? String(user.id) : 'guest';
  const [entry, setEntry] = useState(() => ({ owner, settings: settingsStorage.load(owner) }));
  const [saveFailed, setSaveFailed] = useState(false);
  const [musicError, setMusicError] = useState('');
  const audioRef = useRef(null);

  // Each account keeps its own preferences, so reload them when the user changes.
  if (entry.owner !== owner) setEntry({ owner, settings: settingsStorage.load(owner) });
  const { settings } = entry;

  const update = useCallback((change) => {
    setEntry((prev) => ({ ...prev, settings: { ...prev.settings, ...change(prev.settings) } }));
  }, []);

  const reset = useCallback(() => update(() => DEFAULT_SETTINGS), [update]);

  useEffect(() => {
    setSaveFailed(!settingsStorage.save(entry.owner, entry.settings));
  }, [entry]);

  useEffect(() => {
    const chosen =
      BACKGROUNDS.find((b) => b.id === settings.backgroundId) ||
      BACKGROUNDS.find((b) => b.id === DEFAULT_SETTINGS.backgroundId);
    if (chosen) document.documentElement.style.setProperty('--lobby-bg', `url("${chosen.url}")`);
  }, [settings.backgroundId]);

  const { trackId, musicEnabled } = settings;
  const volume = settings.volume.music;

  useEffect(() => {
    const audio = new Audio();
    audio.loop = true;
    audio.preload = 'auto';
    audio.onerror = () => setMusicError('This track could not be loaded. Check the file in public/assets/audio/music/menu.');
    audioRef.current = audio;
    return () => {
      audio.onerror = null;
      audio.pause();
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    const track = MUSIC_TRACKS.find((t) => t.id === trackId);
    setMusicError('');
    audioRef.current.src = track.src;
  }, [trackId]);

  useEffect(() => {
    audioRef.current.volume = volume / 100;
  }, [volume]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!musicEnabled) {
      audio.pause();
      return undefined;
    }
    const start = () => audio.play().then(stop).catch(() => {});
    const stop = () => {
      window.removeEventListener('pointerdown', start);
      window.removeEventListener('keydown', start);
    };
    window.addEventListener('pointerdown', start);
    window.addEventListener('keydown', start);
    start();
    return stop;
  }, [musicEnabled, trackId]);

  const value = useMemo(
    () => ({ settings, update, reset, saveFailed, musicError }),
    [settings, update, reset, saveFailed, musicError]
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export const useSettings = () => useContext(SettingsContext);