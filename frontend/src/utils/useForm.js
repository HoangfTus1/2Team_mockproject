import { useState } from 'react';

/** Small form helper: values, per-field errors, busy state and server errors. */
export function useForm(initial, validate) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);

  const field = (name) => ({
    name,
    value: values[name],
    error: errors[name],
    onChange: (e) => {
      const { value } = e.target;
      setValues((v) => ({ ...v, [name]: value }));
      setErrors((x) => ({ ...x, [name]: '' }));
    },
  });

  const handleSubmit = (action) => async (e) => {
    e.preventDefault();
    if (busy) return;
    const form = e.currentTarget;
    const focusFirstInvalid = () =>
      requestAnimationFrame(() => form.querySelector('[aria-invalid="true"]')?.focus());

    const found = Object.fromEntries(Object.entries(validate(values)).filter(([, m]) => m));
    setErrors(found);
    setFormError('');
    if (Object.keys(found).length) return focusFirstInvalid();

    setBusy(true);
    try {
      await action(values);
    } catch (err) {
      const fromServer = Object.fromEntries(
        (err.errors || []).filter((x) => x.field in values).map((x) => [x.field, x.message])
      );
      setErrors(fromServer);
      setFormError(err.message);
      focusFirstInvalid();
    } finally {
      setBusy(false);
    }
  };

  return { values, setValues, field, handleSubmit, busy, formError, setFormError, setErrors };
}
