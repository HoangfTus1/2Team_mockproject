import { W, H, tryReload } from './tutorialEngine.js';

const MODIFIERS = [
  ['shiftKey', ['ShiftLeft', 'ShiftRight']],
  ['ctrlKey', ['ControlLeft', 'ControlRight']],
  ['altKey', ['AltLeft', 'AltRight']],
  ['metaKey', ['MetaLeft', 'MetaRight']],
];

export function attachInput({ canvas, game: g, isPlaying = () => true, onKeyDown }) {
  const ct = g.controls;
  const gameKeys = new Set(Object.values(ct));
  const releaseAll = () => g.keys.clear();

  const syncModifiers = (e) => {
    MODIFIERS.forEach(([flag, codes]) => { if (!e[flag]) codes.forEach((c) => g.keys.delete(c)); });
  };

  const kd = (e) => {
    if (!e.code) return;
    syncModifiers(e);
    if (e.metaKey) { releaseAll(); return; }
    if (gameKeys.has(e.code)) e.preventDefault();
    g.keys.add(e.code);
    if (e.code === ct.reload && !e.repeat && isPlaying()) tryReload(g);
    onKeyDown?.(e);
  };
  const ku = (e) => {
    syncModifiers(e);
    if (e.code) g.keys.delete(e.code);
    if (e.code?.startsWith('Meta')) releaseAll();
  };

  const pos = (e) => {
    syncModifiers(e);
    const r = canvas.getBoundingClientRect();
    g.mouse.x = ((e.clientX - r.left) * W) / r.width;
    g.mouse.y = ((e.clientY - r.top) * H) / r.height;
  };
  const md = (e) => {
    pos(e);
    const code = `Mouse${e.button}`;
    g.keys.add(code);
    if (code === ct.reload && isPlaying()) tryReload(g);
  };
  const mu = (e) => g.keys.delete(`Mouse${e.button}`);
  const noMenu = (e) => e.preventDefault();
  const onVisibility = () => { if (document.hidden) releaseAll(); };

  window.addEventListener('keydown', kd);
  window.addEventListener('keyup', ku);
  window.addEventListener('blur', releaseAll);
  window.addEventListener('contextmenu', noMenu);
  window.addEventListener('mouseup', mu);
  window.addEventListener('pointercancel', releaseAll);
  document.addEventListener('visibilitychange', onVisibility);
  canvas.addEventListener('mousemove', pos);
  canvas.addEventListener('mousedown', md);

  return () => {
    window.removeEventListener('keydown', kd);
    window.removeEventListener('keyup', ku);
    window.removeEventListener('blur', releaseAll);
    window.removeEventListener('contextmenu', noMenu);
    window.removeEventListener('mouseup', mu);
    window.removeEventListener('pointercancel', releaseAll);
    document.removeEventListener('visibilitychange', onVisibility);
    canvas.removeEventListener('mousemove', pos);
    canvas.removeEventListener('mousedown', md);
    releaseAll();
  };
}