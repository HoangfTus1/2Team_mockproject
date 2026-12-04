import { MUSIC_TRACKS, VOLUME_CHANNELS } from '../config/settings.js';
import { useSettings } from '../context/SettingsContext.jsx';

export default function AudioSettings() {
  const { settings, update, musicError } = useSettings();

  return (
    <section className="panel" aria-labelledby="audio-title">
      <h2 id="audio-title" className="panel__title">Music and sound</h2>

      <label className="tick audio__toggle">
        <input
          type="checkbox"
          checked={settings.musicEnabled}
          onChange={(e) => update(() => ({ musicEnabled: e.target.checked }))}
        />
        Play background music
      </label>

      <label className="audio__track">
        Track
        <select value={settings.trackId} onChange={(e) => update(() => ({ trackId: e.target.value }))}>
          {MUSIC_TRACKS.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
        </select>
      </label>

      {musicError && <div className="notice notice--error" role="alert">{musicError}</div>}

      {VOLUME_CHANNELS.map(({ id, label, note }) => (
        <div className="volume" key={id}>
          <label htmlFor={`vol-${id}`}>{label}</label>
          <output htmlFor={`vol-${id}`}>{settings.volume[id]}%</output>
          <input
            id={`vol-${id}`}
            type="range"
            min="0"
            max="100"
            value={settings.volume[id]}
            onChange={(e) => {
              const next = Number(e.target.value);
              update((s) => ({ volume: { ...s.volume, [id]: next } }));
            }}
          />
          <small>{note}</small>
        </div>
      ))}
    </section>
  );
}