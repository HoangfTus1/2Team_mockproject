import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import HaloSpinner from '../components/HaloSpinner.jsx';

export default function MainMenu() {
  const { user, logout } = useAuth();
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    document.title = 'Main menu | Horde Survival';
  }, []);

  const handleLogout = () => {
    setLeaving(true);
    logout();
  };

  return (
    <main className="sky">
      <div className="sky__column">
        <header className="brand">
          <p className="brand__name">Horde Survival</p>
          <p className="brand__line">Unofficial fan game</p>
        </header>
        <section className="panel" aria-labelledby="menu-title">
          <h1 id="menu-title" className="panel__title">Hello, {user.username}</h1>
          <p className="panel__intro">Start game, Tutorial and Settings are not built yet.</p>
          <nav className="menu-list" aria-label="Main menu">
            <button type="button" className="action" disabled><span>Start game</span></button>
            <button type="button" className="action action--blue" disabled><span>Tutorial</span></button>
            <button type="button" className="action action--blue" disabled><span>Settings</span></button>
            <button type="button" className="action action--white" onClick={handleLogout} disabled={leaving}>
              <span>{leaving && <HaloSpinner />}{leaving ? 'Logging out…' : 'Log out'}</span>
            </button>
          </nav>
        </section>
      </div>
    </main>
  );
}