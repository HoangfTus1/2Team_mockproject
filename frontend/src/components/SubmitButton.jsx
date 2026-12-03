import HaloSpinner from './HaloSpinner.jsx';

export default function SubmitButton({ busy, busyLabel, children }) {
  return (
    <button type="submit" className="action" disabled={busy}>
      <span>{busy && <HaloSpinner />}{busy ? busyLabel : children}</span>
    </button>
  );
}