import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import HaloSpinner from '../components/HaloSpinner.jsx';
import Leaderboard from '../components/Leaderboard.jsx';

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
          <p className="panel__intro">Ready when you are, Sensei.</p>
          <nav className="menu-list" aria-label="Main menu">
            {/* TODO: point Start game at the Level Setup page once it exists (character select is its first step). */}
            <Link to="/select-character" className="action">
              <span>Start game</span>
            </Link>
            <Link to="/tutorial" className="action action--blue">
              <span>Tutorial</span>
            </Link>
            <Link to="/settings" className="action action--blue">
              <span>Settings</span>
            </Link>
            <button type="button" className="action action--white" onClick={handleLogout} disabled={leaving}>
              <span>{leaving && <HaloSpinner />}{leaving ? 'Logging out…' : 'Log out'}</span>
            </button>
          </nav>
        </section>

        <Leaderboard />
      </div>
    </main>
  );
}
