import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout.jsx';
import TextField from '../components/TextField.jsx';
import Alert from '../components/Alert.jsx';
import SubmitButton from '../components/SubmitButton.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useForm } from '../utils/useForm.js';
import { checkRequired } from '../utils/validation.js';

export default function Login() {
  const { login } = useAuth();
  const location = useLocation();
  const [remember, setRemember] = useState(true);
  const form = useForm({ identifier: location.state?.email || '', password: '' }, (v) => ({
    identifier: checkRequired(v.identifier, 'Enter your email or username'),
    password: v.password ? '' : 'Enter your password',
  }));

  return (
    <AuthLayout title="Welcome back, Sensei" intro="Log in to continue to the main menu.">
      <Alert type="success">{location.state?.notice}</Alert>
      <Alert>{form.formError}</Alert>
      <form noValidate onSubmit={form.handleSubmit((v) => login(v, remember))}>
        <TextField label="Email or username" autoComplete="username" maxLength={255} autoFocus {...form.field('identifier')} />
        <TextField label="Password" type="password" autoComplete="current-password" maxLength={72} {...form.field('password')} />
        <div className="form-row">
          <label className="tick">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
            Keep me signed in
          </label>
          <Link className="textlink" to="/forgot-password" state={location.state}>Forgot password?</Link>
        </div>
        <SubmitButton busy={form.busy} busyLabel="Logging in…">Log in</SubmitButton>
      </form>
      <p className="panel__switch">
        New here? <Link className="textlink" to="/register" state={location.state}>Create an account</Link>
      </p>
    </AuthLayout>
  );
}