import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { request } from '../api/client.js';
import '../components/Tutorial.css';

const TABS = {
  users: { label: 'Players', fields: ['username', 'email', 'role'], canDelete: true },
  runs: { label: 'Leaderboard', fields: ['score', 'wave_reached'], title: 'username', canDelete: true },
  characters: { label: 'Students', fields: ['hp_pct', 'damage_pct', 'speed_pct'], title: 'name' },
};

function Row({ row, tab, onSave, onDelete }) {
  const [draft, setDraft] = useState(row);
  const [confirming, setConfirming] = useState(false);
  const { fields, title, canDelete } = TABS[tab];
  return (
    <form style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'end', marginBottom: 12 }}
      onSubmit={(e) => { e.preventDefault(); onSave(row.id, Object.fromEntries(fields.map((f) => [f, draft[f]]))); }}>
      {title && <b style={{ minWidth: 90 }}>{row[title]}</b>}
      {fields.map((f) => {
        const props = { value: draft[f], required: true, onChange: (e) => setDraft({ ...draft, [f]: e.target.value }) };
        const range = f.endsWith('_pct') ? { min: 25, max: 300 } : { min: f === 'score' ? 0 : 1 };
        return (
          <label key={f}>{f.replace('_pct', ' %').replace('_', ' ')}<br />
            {f === 'role' ? <select {...props}><option>user</option><option>admin</option></select>
              : <input {...props} {...(typeof row[f] === 'number' ? { type: 'number', ...range } : { type: f === 'email' ? 'email' : 'text' })} />}
          </label>
        );
      })}
      <button className="ba-btn">Save</button>
      {canDelete && (
        <button type="button" className="ba-btn ghost" onClick={() => (confirming ? onDelete(row.id) : setConfirming(true))}>
          {confirming ? 'Confirm delete' : 'Delete'}
        </button>
      )}
    </form>
  );
}

export default function AdminPage() {
  const { user, token } = useAuth();
  const [tab, setTab] = useState('users');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [message, setMessage] = useState('');

  const load = useCallback(async () => {
    try {
      const result = await request(`/admin/${tab}?search=${encodeURIComponent(search)}&page=${page}`, { token });
      setData({ ...result, tab });
    } catch (err) {
      setData({ items: [], tab });
      setMessage(err.message);
    }
  }, [tab, search, page, token]);
  useEffect(() => { load(); }, [load]);

  if (user.role !== 'admin') return <Navigate to="/menu" replace />;

  const act = async (id, method, body) => {
    try {
      await request(`/admin/${tab}/${id}`, { method, body, token });
      setMessage(method === 'DELETE' ? 'Deleted.' : 'Saved.');
      load();
    } catch (err) {
      setMessage(err.errors?.[0]?.message || err.message);
    }
  };
  const go = (next) => { setTab(next); setPage(1); setSearch(''); setMessage(''); };
  const ready = data?.tab === tab;

  return (
    <main className="sky sky--center tut-sky">
      <div className="panel" style={{ width: 'min(900px, 100%)' }}>
        <Link to="/menu">Back to menu</Link>
        <h1>Admin</h1>
        {Object.entries(TABS).map(([key, t]) => (
          <button key={key} className={`ba-btn ${key === tab ? '' : 'ghost'}`} onClick={() => go(key)}>{t.label}</button>
        ))}
        <p><input aria-label="Search" placeholder="Search by name" value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }} /></p>
        <p role="status">{message}</p>
        {!ready && <p>Loading…</p>}
        {ready && !data.items.length && <p>Nothing found.</p>}
        {ready && data.items.map((row) => (
          <Row key={`${tab}-${row.id}`} row={row} tab={tab}
            onSave={(id, body) => act(id, 'PATCH', body)} onDelete={(id) => act(id, 'DELETE')} />
        ))}
        <button className="ba-btn ghost" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
        <button className="ba-btn ghost" disabled={!data?.hasMore} onClick={() => setPage(page + 1)}>Next</button>
      </div>
    </main>
  );
}