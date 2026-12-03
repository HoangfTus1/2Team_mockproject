import { PASSWORD_RULES } from '../utils/validation.js';

export default function PasswordRules({ value }) {
  return (
    <ul className="rules" aria-label="You need a password, Sensei!!">
      {PASSWORD_RULES.map((rule) => {
        const met = rule.test(value);
        return (
          <li key={rule.label} className={met ? 'rules__met' : undefined}>
            {rule.label}<span className="visually-hidden">{met ? ' (met)' : ' (not met)'}</span>
          </li>
        );
      })}
    </ul>
  );
}