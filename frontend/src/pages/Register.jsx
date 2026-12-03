import { Link, useLocation } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout.jsx';
import TextField from '../components/TextField.jsx';
import PasswordRules from '../components/PasswordRules.jsx';
import Alert from '../components/Alert.jsx';
import SubmitButton from '../components/SubmitButton.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useForm } from '../utils/useForm.js';
import { checkConfirm, checkEmail, checkNewPassword, checkUsername } from '../utils/validation.js';

export default function Register() {
  const { register } = useAuth();
  const location = useLocation();
  const form = useForm({ username: '', email: '', password: '', confirm: '' }, (v) => ({
    username: checkUsername(v.username),
    email: checkEmail(v.email),
    password: checkNewPassword(v.password),
    confirm: checkConfirm(v.password, v.confirm),
  }));

  const submit = ({ username, email, password }) =>
    register({ username: username.trim(), email: email.trim(), password });

  return (
    <AuthLayout title="Create your account" intro="Your best round is saved to this account.">
      <Alert>{form.formError}</Alert>
      <form noValidate onSubmit={form.handleSubmit(submit)}>
        <TextField label="Username" autoComplete="username" maxLength={30} autoFocus {...form.field('username')} />
        <TextField label="Email" type="email" autoComplete="email" maxLength={255} {...form.field('email')} />
        <TextField label="Password" type="password" autoComplete="new-password" maxLength={72} {...form.field('password')} />
        <PasswordRules value={form.values.password} />
        <TextField label="Confirm password" type="password" autoComplete="new-password" maxLength={72} {...form.field('confirm')} />
        <SubmitButton busy={form.busy} busyLabel="Creating account…">Create account</SubmitButton>
      </form>
      <p className="panel__switch">
        Already have an account? <Link className="textlink" to="/login" state={location.state}>Log in</Link>
      </p>
    </AuthLayout>
  );
}