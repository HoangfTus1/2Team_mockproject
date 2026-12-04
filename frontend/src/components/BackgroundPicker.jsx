import { BACKGROUNDS } from '../config/backgrounds.js';
import { useSettings } from '../context/SettingsContext.jsx';

export default function BackgroundPicker() {
  const { settings, update } = useSettings();

  return (
    <section className="panel settings__wide" aria-labelledby="background-title">
      <h2 id="background-title" className="panel__title">Menu background</h2>
      {BACKGROUNDS.length === 0 ? (
        <p className="panel__intro">No images found in src/background.</p>
      ) : (
        <ul className="thumbs">
          {BACKGROUNDS.map(({ id, url, label }) => (
            <li key={id}>
              <button
                type="button"
                className="thumb"
                aria-pressed={settings.backgroundId === id}
                onClick={() => update(() => ({ backgroundId: id }))}
              >
                <img src={url} alt="" loading="lazy" />
                <span>{label}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}