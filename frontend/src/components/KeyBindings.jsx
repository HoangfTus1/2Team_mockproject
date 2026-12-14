import { useEffect, useState } from 'react';
import { CONTROL_ACTIONS } from '../config/settings.js';
import { useSettings } from '../context/SettingsContext.jsx';
import { bindingLabel, rebind } from '../utils/keybinds.js';

function swallowFollowUp() {
  const types = ['click', 'auxclick', 'contextmenu', 'mouseup'];
  const block = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'mouseup') {
      setTimeout(() => types.forEach((t) => window.removeEventListener(t, block, true)), 50);
    }
  };
  types.forEach((t) => window.addEventListener(t, block, true));
}

export default function KeyBindings() {
  const { settings, update } = useSettings();
  const [listening, setListening] = useState(null);

  useEffect(() => {
    if (!listening) return undefined;

    const assign = (code) => {
      update((s) => ({ controls: rebind(s.controls, listening, code) }));
      setListening(null);
    };
    const onKey = (e) => {
      e.preventDefault();
      window.addEventListener('keyup', (up) => up.preventDefault(), { once: true, capture: true });
      if (e.code === 'Escape' || e.code === 'KeyE') setListening(null); // E is the skill key, Esc pauses
      else if (e.code && !e.code.startsWith('Meta')) assign(e.code);
    };
    const onMouse = (e) => {
      e.preventDefault();
      e.stopPropagation();
      swallowFollowUp();
      assign(`Mouse${e.button}`);
    };

    window.addEventListener('keydown', onKey, true);
    window.addEventListener('mousedown', onMouse, true);
    return () => {
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('mousedown', onMouse, true);
    };
  }, [listening, update]);

  return (
    <section className="panel" aria-labelledby="controls-title">
      <h2 id="controls-title" className="panel__title">Controls</h2>
      <p className="panel__intro" role="status">
        {listening
          ? 'Press a key or mouse button. Esc cancels.'
          : 'Select a binding to change it. A binding already in use is swapped.'}
      </p>
      <ul className="binds">
        {CONTROL_ACTIONS.map(({ id, label }) => (
          <li key={id}>
            <span id={`bind-${id}`}>{label}</span>
            <button
              type="button"
              className={`bind ${listening === id ? 'bind--listening' : ''}`}
              aria-describedby={`bind-${id}`}
              onClick={() => setListening(id)}
            >
              {listening === id ? 'Waiting…' : bindingLabel(settings.controls[id])}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}