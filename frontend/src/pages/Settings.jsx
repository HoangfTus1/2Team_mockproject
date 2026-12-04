import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AudioSettings from '../components/AudioSettings.jsx';
import BackgroundPicker from '../components/BackgroundPicker.jsx';
import KeyBindings from '../components/KeyBindings.jsx';
import { useSettings } from '../context/SettingsContext.jsx';

export default function Settings() {
  const { reset, saveFailed } = useSettings();
  const [confirming, setConfirming] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    document.title = 'Settings | Horde Survival';
  }, []);

  const handleReset = () => {
    reset();
    setConfirming(false);
    setDone(true);
  };

  return (
    <main className="sky sky--center">
      <div className="settings">
        <header className="settings__head">
          <h1>Settings</h1>
          <Link to="/menu" className="action action--white settings__back"><span>Back to menu</span></Link>
        </header>

        {saveFailed && (
          <div className="notice notice--error" role="alert">
            Your browser blocked storage, so changes will be lost when you close the page.
          </div>
        )}

        <div className="settings__grid">
          <KeyBindings />
          <AudioSettings />
          <BackgroundPicker />
        </div>

        <footer className="panel settings__reset">
          {confirming ? (
            <>
              <p>Reset controls, sound and background to default?</p>
              <button type="button" className="action" onClick={handleReset}><span>Yes, reset</span></button>
              <button type="button" className="action action--white" onClick={() => setConfirming(false)}><span>Cancel</span></button>
            </>
          ) : (
            <>
              <p role="status">{done ? 'Default settings restored.' : 'Changes are saved automatically.'}</p>
              <button type="button" className="action action--white" onClick={() => { setConfirming(true); setDone(false); }}>
                <span>Reset to default</span>
              </button>
            </>
          )}
        </footer>
      </div>
    </main>
  );
}