import { useAuth } from '../context/AuthContext.jsx';
import HaloSpinner from './HaloSpinner.jsx';

export default function SessionScreen() {
  const { status, restore, clearSession } = useAuth();
  return (
    <main className="sky sky--center">
      <section className="panel panel--narrow">
        {status === 'loading' ? (
          <div className="session" role="status">
            <HaloSpinner large />
            <p>Connecting…</p>
          </div>
        ) : (
          <div className="session" role="alert">
            <h2 className="panel__title">Connection lost</h2>
            <p>Your saved session could not be checked. Make sure the server is running.</p>
            <button type="button" className="action" onClick={restore}><span>Try again</span></button>
            <button type="button" className="textlink" onClick={clearSession}>Back to log in</button>
          </div>
        )}
      </section>
    </main>
  );
}