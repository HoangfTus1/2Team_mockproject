import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import CharacterSelect from '../components/CharacterSelect.jsx';
import MapPicker from '../components/MapPicker.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useSettings } from '../context/SettingsContext.jsx';
import { request } from '../api/client.js';
import { getMap, loadSelectedMapId, saveSelectedMapId } from '../data/maps.js';
import { createGame, castSkill, loadBuffImages, W, H } from '../game/tutorialEngine.js';
import { attachInput } from '../game/input.js';
import { DIFFICULTY, startEndless, stepEndless, drawEndless } from '../game/endless.js';
import '../components/Tutorial.css';

function Game({ character, mapId, difficulty, onRetry, onExit }) {
  const ref = useRef(null);
  const { token } = useAuth();
  const { settings } = useSettings();
  const [over, setOver] = useState(null);
  const [save, setSave] = useState('');
  const [paused, setPaused] = useState(false);
  const pause = useRef(false);

  const submit = async (run) => {
    setSave('Saving your run…');
    try {
      const data = await request('/characters?limit=50');
      const found = (data.items || data).find((c) => c.name === character.dbName);
      if (!found) throw new Error('Student missing in database. Run the seed again.');
      await request('/runs', { method: 'POST', token, body: { ...run, character_id: found.id } });
      setSave('Run saved.');
    } catch (err) {
      setSave(`Not saved: ${err.message}`);
    }
  };

  useEffect(() => {
    const canvas = ref.current, ctx = canvas.getContext('2d'), imgs = loadBuffImages();
    const g = createGame({ character, controls: settings.controls, map: getMap(mapId) });
    startEndless(g, difficulty);
    let raf, last = performance.now(), ended = false;
    const detach = attachInput({
      canvas, game: g, isPlaying: () => !pause.current && !ended,
      onKeyDown: (e) => {
        if (e.code === 'Escape') { pause.current = !pause.current; setPaused(pause.current); }
        else if (e.code === g.controls.skill && !e.repeat && !pause.current && !ended) castSkill(g);
      },
    });
    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!pause.current) stepEndless(g, dt);
      drawEndless(ctx, g, imgs);
      if (g.player.dead) {
        ended = true;
        const run = {
          wave_reached: Math.min(1000, g.round), enemies_killed: g.stats.kills,
          survival_seconds: Math.floor(g.t), score: g.stats.kills * 10 + g.round * 100,
        };
        setOver(run); submit(run);
        return;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); detach(); };
  }, []);

  return (
    <main className="sky sky--center tut-sky">
      <div className="tut-wrap">
        <canvas ref={ref} width={W} height={H} style={{ width: '100%', borderRadius: 12 }} />
        {paused && !over && <p className="panel">Paused. Press Esc to resume.</p>}
        {over && (
          <div className="panel" role="status">
            <h2>Game over at round {over.wave_reached}</h2>
            <p>{over.enemies_killed} enemies defeated, score {over.score}. {save}</p>
            {save.startsWith('Not') && <button className="ba-btn" onClick={() => submit(over)}>Save again</button>}
            <button className="ba-btn" onClick={onRetry}>Play again</button>
          </div>
        )}
        <button className="ba-btn ghost" onClick={onExit}>Back to menu</button>
      </div>
    </main>
  );
}

export default function PlayPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState('student');
  const [character, setCharacter] = useState(null);
  const [mapId, setMapId] = useState(loadSelectedMapId);
  const [difficulty, setDifficulty] = useState('normal');
  const [attempt, setAttempt] = useState(0);
  const menu = () => navigate('/menu');

  if (step === 'student') {
    return <CharacterSelect onBack={menu} onConfirm={async (c) => {
      let t;
      try { t = (await request('/tuning')).find((x) => x.name === c.dbName); } catch { }
      const k = (v) => (v ?? 100) / 100;
      const stats = { ...c.stats, hp: Math.round(c.stats.hp * k(t?.hp_pct)), damage: c.stats.damage * k(t?.damage_pct), speed: c.stats.speed * k(t?.speed_pct) };
      setCharacter({ ...c, stats }); setStep('level');
    }} />;
  }
  if (step === 'game') {
    return <Game key={attempt} {...{ character, mapId, difficulty }} onRetry={() => setAttempt(attempt + 1)} onExit={menu} />;
  }
  return (
    <main className="sky sky--center tut-sky">
      <div className="panel">
        <h1>Level setup</h1>
        <h2>Map</h2>
        <MapPicker value={mapId} onChange={(id) => { setMapId(id); saveSelectedMapId(id); }} />
        <h2>Difficulty</h2>
        {Object.keys(DIFFICULTY).map((d) => (
          <button key={d} className={`ba-btn ${d === difficulty ? '' : 'ghost'}`} aria-pressed={d === difficulty} onClick={() => setDifficulty(d)}>
            {d[0].toUpperCase() + d.slice(1)}
          </button>
        ))}
        <p>Playing as {character.name}.</p>
        <button className="ba-btn ghost" onClick={() => setStep('student')}>Change student</button>
        <button className="ba-btn" onClick={() => setStep('game')}>Start game</button>
      </div>
    </main>
  );
}