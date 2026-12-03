import { useEffect } from 'react';

export default function AuthLayout({ title, intro, children }) {
  useEffect(() => {
    document.title = `${title} | Horde Survival`;
  }, [title]);

  return (
    <main className="sky">
      <div className="sky__column">
        <header className="brand">
          <p className="brand__name">Welcome, Sensei</p>
          <p className="brand__line">Unofficial fan game</p>
        </header>
        <section className="panel" aria-labelledby="panel-title">
          <h1 id="panel-title" className="panel__title">{title}</h1>
          {intro && <p className="panel__intro">{intro}</p>}
          {children}
        </section>
      </div>
    </main>
  );
}