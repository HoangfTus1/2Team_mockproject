import { useId, useState } from 'react';

export default function TextField({ label, error, hint, type = 'text', ...input }) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const isPassword = type === 'password';
  const noteId = `${id}-note`;

  return (
    <div className={`tf${error ? ' tf--invalid' : ''}`}>
      <label htmlFor={id}>{label}</label>
      <div className="tf__box">
        <input
          id={id}
          type={isPassword && visible ? 'text' : type}
          aria-invalid={Boolean(error)}
          aria-describedby={error || hint ? noteId : undefined}
          {...input}
        />
        {isPassword && (
          <button type="button" className="tf__toggle" onClick={() => setVisible((v) => !v)}
            aria-label={`${visible ? 'Hide' : 'Show'} ${label.toLowerCase()}`}>
            {visible ? 'Hide' : 'Show'}
          </button>
        )}
      </div>
      {(error || hint) && <p id={noteId} className="tf__note">{error || hint}</p>}
    </div>
  );
}