const nodemailer = require('nodemailer');
const env = require('../config/env');

const transport = env.SMTP_HOST
  ? nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465,
      auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined,
    })
  : null;

const sendResetCode = async (to, code, minutes) => {
  if (!transport) {
    if (env.NODE_ENV === 'production') throw new Error('SMTP_HOST is not configured');
    console.log(`[dev mail] Password reset code for ${to}: ${code} (valid ${minutes} minutes)`);
    return;
  }
  await transport.sendMail({
    from: env.MAIL_FROM,
    to,
    subject: 'Your password reset code',
    text: `Your reset code is ${code}. It expires in ${minutes} minutes.\nIf you did not ask for this, ignore this email.`,
  });
};

module.exports = { sendResetCode };
