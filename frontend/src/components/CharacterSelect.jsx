import { useState } from 'react';
import { CHARACTERS, STAT_MAX, getCharacter, loadSelectedCharacterId, saveSelectedCharacterId } from '../data/characters.js';
import { fmt } from '../data/tokens.js';
import { useSettings } from '../context/SettingsContext.jsx';
import { DEFAULT_CONTROLS } from '../game/tutorialEngine.js';
import './Tutorial.css'; // shared button styles

/** Cropped face icon; falls back to a coloured initial if the file is missing. */
export function CharIcon({ character, size = 72 }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="cs-icon" style={{ width: size, height: size, background: character.color }}>
      {failed ? <span style={{ fontSize: size * 0.5 }}>{character.name[0]}</span>
        : <img src={character.icon} alt={character.name} onError={() => setFailed(true)} />}
    </div>
  );
}

function StatBar({ label, value, max, suffix = '' }) {
  return (
    <div className="cs-stat">
      <span>{label}</span>
      <div className="cs-stat-bar"><div style={{ width: `${Math.min(100, (value / max) * 100)}%` }} /></div>
      <b>{value}{suffix}</b>
    </div>
  );
}

/** Props: onConfirm(character), onBack(). The selection is also saved in localStorage. */
export default function CharacterSelect({ onConfirm, onBack }) {
  const { settings } = useSettings();
  const controls = { ...DEFAULT_CONTROLS, ...settings.controls };
  const [selectedId, setSelectedId] = useState(loadSelectedCharacterId());
  const c = getCharacter(selectedId);

  const confirm = () => { saveSelectedCharacterId(c.id); onConfirm?.(c); };

  return (
    <main className="sky sky--center tut-sky">
      <div className="tut-wrap">
        <div className="tut-header">
          <button type="button" className="ba-btn ghost" onClick={onBack}>← Menu</button>
          <h1>Choose your Student</h1>
          <span />
        </div>

        <div className="cs-layout">
          <div className="cs-list">
            {CHARACTERS.map((ch) => (
              <button type="button" key={ch.id} className={`cs-pick ${ch.id === selectedId ? 'active' : ''}`} onClick={() => setSelectedId(ch.id)}>
                <CharIcon character={ch} />
                <div>
                  <div className="cs-name">{ch.name}</div>
                  <div className="cs-role">{ch.title}</div>
                </div>
              </button>
            ))}
          </div>

          <div className="panel cs-detail">
            <div className="cs-head" style={{ borderColor: c.color }}>
              <CharIcon character={c} size={96} />
              <div>
                <h2>{c.name}</h2>
                <div className="cs-role">{c.title}</div>
              </div>
            </div>

            <h3>Stats</h3>
            <StatBar label="HP" value={c.stats.hp} max={STAT_MAX.hp} />
            <StatBar label="Speed" value={c.stats.speed} max={STAT_MAX.speed} />
            <StatBar label="Damage" value={c.stats.damage} max={STAT_MAX.damage} />
            <StatBar label="Fire rate" value={c.stats.fireRate} max={STAT_MAX.fireRate} suffix="/s" />
            <StatBar label="Magazine" value={c.stats.ammo} max={STAT_MAX.ammo} />
            <div className="cs-reload">Reload time: {c.stats.reload}s</div>

            <h3>Skill: {c.skill.name} <small>(cooldown {c.skill.cooldown}s)</small></h3>
            <p className="cs-desc">{c.skill.description}</p>
            <div className="cs-how">
              <b>How to use</b>
              <ol>{c.skill.howTo.map((s) => <li key={s}>{fmt(s, controls)}</li>)}</ol>
            </div>

            <div className="cs-actions">
              <button type="button" className="ba-btn" onClick={confirm}>Confirm {c.name}</button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
