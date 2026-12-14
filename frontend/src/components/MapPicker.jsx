import { MAPS } from '../data/maps.js';

export default function MapPicker({ value, onChange }) {
  return (
    <ul className="thumbs">
      {MAPS.map((m) => (
        <li key={m.id}>
          <button type="button" className="thumb" aria-pressed={value === m.id} onClick={() => onChange(m.id)}>
            <span className="map-swatch" aria-hidden="true" style={{ background: `linear-gradient(180deg, ${m.sky[0]}, ${m.sky[1]})` }} />
            <span>{m.name}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}