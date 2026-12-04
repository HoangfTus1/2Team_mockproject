const NAMES = {
  Mouse0: 'Left click',
  Mouse1: 'Middle click',
  Mouse2: 'Right click',
  Mouse3: 'Mouse back',
  Mouse4: 'Mouse forward',
  ShiftLeft: 'L Shift',
  ShiftRight: 'R Shift',
  ControlLeft: 'L Ctrl',
  ControlRight: 'R Ctrl',
  AltLeft: 'L Alt',
  AltRight: 'R Alt',
  Space: 'Space',
  ArrowUp: '↑',
  ArrowDown: '↓',
  ArrowLeft: '←',
  ArrowRight: '→',
};

export const bindingLabel = (code) => NAMES[code] || code.replace(/^(Key|Digit)/, '').replace(/^Numpad/, 'Num ');

export function rebind(controls, action, code) {
  const other = Object.keys(controls).find((a) => a !== action && controls[a] === code);
  return { ...controls, [action]: code, ...(other && { [other]: controls[action] }) };
}