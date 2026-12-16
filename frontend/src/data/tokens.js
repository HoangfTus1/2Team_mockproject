import { bindingLabel } from '../utils/keybinds.js';

export function fmt(text, c) {
  const map = {
    move: [c.moveUp, c.moveLeft, c.moveDown, c.moveRight].map(bindingLabel).join(' '),
    sprint: bindingLabel(c.sprint),
    fire: bindingLabel(c.fire),
    reload: bindingLabel(c.reload),
    skill: bindingLabel(c.skill),
  };
  return text.replace(/\{(\w+)\}/g, (m, k) => map[k] ?? m);
}