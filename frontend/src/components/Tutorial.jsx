import { useEffect, useRef, useState } from 'react';
import { TUTORIAL_LEVELS } from '../data/tutorialLevels.js';
import { CHARACTERS, getCharacter, loadSelectedCharacterId } from '../data/characters.js';
import { fmt } from '../data/tokens.js';
import { useSettings } from '../context/SettingsContext.jsx';
import { createGame, update, draw, loadBuffImages, loadMapImage, setCharacter, DEFAULT_CONTROLS, W, H } from '../game/tutorialEngine.js';
import { attachInput } from '../game/input.js';
import { getMap, loadSelectedMapId, saveSelectedMapId } from '../data/maps.js';
import MapPicker from './MapPicker.jsx';
import './Tutorial.css';

const DONE_KEY = 'horde.tutorialDone';
const loadDone = () => { try { return JSON.parse(localStorage.getItem(DONE_KEY)) || []; } catch { return []; } };
const saveDone = (d) => { try { localStorage.setItem(DONE_KEY, JSON.stringify(d)); } catch {} };

export default function Tutorial({ onExit }) {
  const { settings } = useSettings();
  const controls = { ...DEFAULT_CONTROLS, ...settings.controls };
  const [levelIdx, setLevelIdx] = useState(null);
  const [done, setDone] = useState(loadDone);
  const [run, setRun] = useState(0);
  const [mapId, setMapId] = useState(loadSelectedMapId);
  const pickMap = (id) => { saveSelectedMapId(id); setMapId(id); };

  const markDone = (id) => setDone((d) => {
    if (d.includes(id)) return d;
    const n = [...d, id]; saveDone(n); return n;
  });

  if (levelIdx === null) {
    return (
      <main className="sky sky--center tut-sky">
        <div className="tut-wrap">
          <div className="tut-header">
            <button type="button" className="ba-btn ghost" onClick={onExit}>← Menu</button>
            <h1>Tutorial</h1>
            <span>{done.length}/{TUTORIAL_LEVELS.length} done</span>
          </div>
          <div className="tut-grid">
            {TUTORIAL_LEVELS.map((l, i) => (
              <button type="button" key={l.id} className={`tut-card ${done.includes(l.id) ? 'done' : ''}`} onClick={() => setLevelIdx(i)}>
                <div className="tut-num">{l.id}</div>
                <div className="tut-title">{l.title}</div>
                <div className="tut-feature">{l.feature}</div>
                {done.includes(l.id) && <div className="tut-check">✓</div>}
              </button>
            ))}
          </div>
          <section className="panel tut-maps" aria-labelledby="tut-map-title">
            <h2 id="tut-map-title" className="panel__title">Arena map</h2>
            <MapPicker value={mapId} onChange={pickMap} />
          </section>
        </div>
      </main>
    );
  }

  return (
    <TutorialPlay
      key={`${levelIdx}-${run}`}
      level={TUTORIAL_LEVELS[levelIdx]}
      total={TUTORIAL_LEVELS.length}
      controls={controls}
      map={getMap(mapId)}
      onDone={markDone}
      onBack={() => setLevelIdx(null)}
      onReplay={() => setRun((r) => r + 1)}
      onNext={() => setLevelIdx(levelIdx + 1 < TUTORIAL_LEVELS.length ? levelIdx + 1 : null)}
      isLast={levelIdx === TUTORIAL_LEVELS.length - 1}
    />
  );
}

function TutorialPlay({ level, total, controls, map, onDone, onBack, onNext, onReplay, isLast }) {
  const canvasRef = useRef(null);
  const gameRef = useRef(null);
  const phaseRef = useRef('intro');
  const [phase, setPhase] = useState('intro');
  const [cur, setCur] = useState(0);
  const [charId, setCharId] = useState(loadSelectedCharacterId());

  const start = () => { gameRef.current?.keys.clear(); phaseRef.current = 'play'; setPhase('play'); };

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const g = createGame({ character: getCharacter(loadSelectedCharacterId()), controls, map });
    level.setup(g);
    gameRef.current = g;
    const imgs = loadBuffImages();
    imgs.map = loadMapImage(map);
    let raf; let last = performance.now(); let acc = 0;

    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (phaseRef.current === 'play') {
        update(g, dt);
        const c = level.progress(g);
        acc += dt;
        if (acc > 0.1) { acc = 0; setCur(c); }
        if (c >= level.target) { setCur(level.target); phaseRef.current = 'done'; setPhase('done'); onDone(level.id); }
      }
      draw(ctx, g, imgs);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const detachInput = attachInput({
      canvas,
      game: g,
      isPlaying: () => phaseRef.current === 'play',
      onKeyDown: (e) => {
        if (!level.allowSwap || !/^Digit[1-9]$/.test(e.code)) return;
        const ch = CHARACTERS[Number(e.code.slice(5)) - 1];
        if (ch) { setCharacter(g, ch); setCharId(ch.id); }
      },
    });
    return () => {
      cancelAnimationFrame(raf);
      detachInput();
    };
  }, []);

  const pct = Math.min(100, (cur / level.target) * 100);
  const keysHelp = fmt('Move {move} · Sprint {sprint} · Fire {fire} · Reload {reload} · Skill {skill}', controls);

  return (
    <main className="sky sky--center tut-sky">
      <div className="tut-wrap">
        <div className="tut-header">
          <button type="button" className="ba-btn ghost" onClick={onBack}>← Levels</button>
          <h1>Level {level.id}/{total}: {level.title}</h1>
          <span>{getCharacter(charId).name}</span>
        </div>

        <div className="panel tut-objective">
          <div><strong>Objective:</strong> {level.objective} <em>({Math.floor(cur)}/{level.target} {level.unit})</em></div>
          <div className="tut-progress"><div style={{ width: `${pct}%` }} /></div>
        </div>

        <div className="tut-stage">
          <canvas ref={canvasRef} width={W} height={H} />

          {phase === 'intro' && (
            <div className="tut-overlay">
              <div className="tut-modal">
                <div className="tut-badge">NEW: {level.feature}</div>
                <h2>{level.title}</h2>
                {level.intro.map((l) => <p key={l}>{fmt(l, controls)}</p>)}
                <p className="tut-keys">{keysHelp}</p>
                <button type="button" className="ba-btn" onClick={start}>Start</button>
              </div>
            </div>
          )}

          {phase === 'done' && (
            <div className="tut-overlay">
              <div className="tut-modal">
                <div className="tut-badge ok">Level complete!</div>
                <h2>{isLast ? 'Tutorial finished' : `Level ${level.id} cleared`}</h2>
                <p>{isLast ? 'You know everything you need. Good luck, Sensei!' : 'Ready for the next lesson?'}</p>
                <div className="tut-actions">
                  <button type="button" className="ba-btn ghost" onClick={onReplay}>Replay</button>
                  <button type="button" className="ba-btn" onClick={onNext}>{isLast ? 'Back to levels' : 'Next level →'}</button>
                </div>
              </div>
            </div>
          )}
        </div>
        <p className="tut-footer">{level.allowSwap ? `Press ${CHARACTERS.map((c, i) => `${i + 1} ${c.name}`).join(' / ')} to swap student. ` : ''}{keysHelp}</p>
      </div>
    </main>
  );
}