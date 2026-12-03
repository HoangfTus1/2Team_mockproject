import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout.jsx';
import TextField from '../components/TextField.jsx';
import PasswordRules from '../components/PasswordRules.jsx';
import Alert from '../components/Alert.jsx';
import SubmitButton from '../components/SubmitButton.jsx';
import { authApi } from '../api/auth.js';
import { useForm } from '../utils/useForm.js';
import { checkCode, checkConfirm, checkEmail, checkNewPassword } from '../utils/validation.js';

const RESEND_SECONDS = 60;
function RequestStep({ onSent }) {
  const form = useForm({ email: '' }, (v) => ({ email: checkEmail(v.email) }));
  const submit = async ({ email }) => {
    await authApi.forgotPassword({ email: email.trim() });
    onSent(email.trim());
  };

  return (
    <AuthLayout title="Forgot password" intro="Enter your account email and we will send you a 6-digit code.">
      <Alert>{form.formError}</Alert>
      <form noValidate onSubmit={form.handleSubmit(submit)}>
        <TextField label="Email" type="email" autoComplete="email" maxLength={255} autoFocus {...form.field('email')} />
        <SubmitButton busy={form.busy} busyLabel="Sending code…">Send code</SubmitButton>
      </form>
      <p className="panel__switch"><Link className="textlink" to="/login">Back to log in</Link></p>
    </AuthLayout>
  );
}

function ResetStep({ email, onChangeEmail }) {
  const navigate = useNavigate();
  const [wait, setWait] = useState(RESEND_SECONDS);
  const [resending, setResending] = useState(false);
  const [notice, setNotice] = useState(`If ${email} is registered, a code is on its way. It expires in 15 minutes.`);
  const form = useForm({ code: '', password: '', confirm: '' }, (v) => ({
    code: checkCode(v.code),
    password: checkNewPassword(v.password),
    confirm: checkConfirm(v.password, v.confirm),
  }));

  useEffect(() => {
    if (wait <= 0) return undefined;
    const timer = setTimeout(() => setWait((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  const resend = async () => {
    setResending(true);
    form.setFormError('');
    setNotice('');
    try {
      await authApi.forgotPassword({ email });
      setNotice('A new code has been requested. Only the newest code works.');
      setWait(RESEND_SECONDS);
    } catch (err) {
      form.setFormError(err.message);
    } finally {
      setResending(false);
    }
  };

  const submit = async ({ code, password }) => {
    await authApi.resetPassword({ email, code: code.trim(), password });
    navigate('/login', {
      replace: true,
      state: { notice: 'Password updated. Log in with your new password.', email },
    });
  };

  return (
    <AuthLayout title="Reset password">
      <Alert type="success">{notice}</Alert>
      <Alert>{form.formError}</Alert>
      <form noValidate onSubmit={form.handleSubmit(submit)}>
        <TextField label="6-digit code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} autoFocus {...form.field('code')} />
        <TextField label="New password" type="password" autoComplete="new-password" maxLength={72} {...form.field('password')} />
        <PasswordRules value={form.values.password} />
        <TextField label="Confirm new password" type="password" autoComplete="new-password" maxLength={72} {...form.field('confirm')} />
        <SubmitButton busy={form.busy} busyLabel="Updating password…">Update password</SubmitButton>
      </form>
      <div className="form-row form-row--foot">
        <button type="button" className="textlink" onClick={onChangeEmail}>Use another email</button>
        <button type="button" className="textlink" onClick={resend} disabled={wait > 0 || resending}>
          {resending ? 'Sending…' : wait > 0 ? `Resend code in ${wait}s` : 'Resend code'}
        </button>
      </div>
      <p className="panel__switch"><Link className="textlink" to="/login">Back to log in</Link></p>
    </AuthLayout>
  );
}

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  return email
    ? <ResetStep email={email} onChangeEmail={() => setEmail('')} />
    : <RequestStep onSent={setEmail} />;
}