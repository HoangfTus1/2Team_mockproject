import { MAPS } from '../data/maps.js';

export default function MapPicker({ value, onChange }) {
  return (
    <ul className="thumbs">
      {MAPS.map((m) => (
        <li key={m.id}>
          <button type="button" className="thumb" aria-pressed={value === m.id} onClick={() => onChange(m.id)}>
            {m.image ? <img src={m.image} alt="" loading="lazy" /> : <span className="map-fallback" aria-hidden="true" />}
            <span>{m.name}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}