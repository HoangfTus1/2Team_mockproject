import { useCallback, useEffect, useState } from 'react';
import { runsApi } from '../api/runs.js';
import { useAuth } from '../context/AuthContext.jsx';
import HaloSpinner from './HaloSpinner.jsx';

export default function Leaderboard() {
  const { token, clearSession } = useAuth();
  const [state, setState] = useState({ status: 'loading' });

  const load = useCallback(async () => {
    setState({ status: 'loading' });
    try {
      const [top, mine] = await Promise.all([runsApi.leaderboard(), runsApi.myBest(token)]);
      setState({ status: 'ready', top, best: mine[0]?.wave_reached ?? null });
    } catch (err) {
      if (err.status === 401) clearSession();
      else setState({ status: 'error', message: err.message });
    }
  }, [token, clearSession]);

  useEffect(() => {
    if (token) load();
  }, [token, load]);

  return (
    <section className="panel board" aria-labelledby="board-title">
      <h2 id="board-title" className="panel__title">Leaderboard</h2>

      {state.status === 'loading' && (
        <p className="board__state" role="status"><HaloSpinner /> Loading records…</p>
      )}

      {state.status === 'error' && (
        <div className="notice notice--error" role="alert">
          {state.message}{' '}
          <button type="button" className="textlink" onClick={load}>Try again</button>
        </div>
      )}

      {state.status === 'ready' && (
        <>
          <p className="board__best">
            Your highest round <strong>{state.best ?? '—'}</strong>
          </p>
          {state.top.length === 0 ? (
            <p className="board__state">There is no player on the leaderboard yet.</p>
          ) : (
            <ol className="board__list">
              {state.top.map((run, index) => (
                <li key={run.id}>
                  <span className="board__rank">{index + 1}</span>
                  <span className="board__name">
                    {run.username}
                    <small>{run.character_name}</small>
                  </span>
                  <span className="board__round">Round {run.wave_reached}</span>
                </li>
              ))}
            </ol>
          )}
        </>
      )}
    </section>
  );
}