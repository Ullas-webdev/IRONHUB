const nodemailer = require('nodemailer');

// ── Transport ─────────────────────────────────────────────────
// In production, swap 'gmail' for SendGrid / SES / Resend etc.
const transporter = nodemailer.createTransport({
  host:   process.env.SMTP_HOST    || 'smtp.gmail.com',
  port:   process.env.SMTP_PORT    || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
  },
});

const FROM = `"IronHub Gym" <${process.env.SMTP_USER || 'noreply@ironhub.com'}>`;

// ── Templates ─────────────────────────────────────────────────
const base = (content) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8"/>
  <style>
    body { margin:0; padding:0; background:#0a0a0f; font-family:'Helvetica Neue',sans-serif; }
    .wrap { max-width:560px; margin:40px auto; background:#111118; border:1px solid #25252f; border-radius:16px; overflow:hidden; }
    .header { background:#0a0a0f; padding:32px; border-bottom:1px solid #25252f; }
    .logo { font-size:32px; font-weight:900; letter-spacing:4px; color:#e8ff47; }
    .body { padding:32px; color:#f0f0f5; }
    h2 { margin:0 0 16px; font-size:22px; letter-spacing:1px; }
    p  { margin:0 0 12px; font-size:14px; line-height:1.6; color:#c0c0d0; }
    .btn { display:inline-block; background:#e8ff47; color:#0a0a0f; padding:12px 28px; border-radius:8px; font-weight:700; font-size:14px; text-decoration:none; letter-spacing:1px; margin:16px 0; }
    .pill { display:inline-block; background:rgba(232,255,71,0.1); border:1px solid rgba(232,255,71,0.25); color:#e8ff47; padding:4px 12px; border-radius:20px; font-size:12px; font-family:monospace; }
    .footer { padding:20px 32px; border-top:1px solid #25252f; font-size:11px; color:#555; }
    table.details { width:100%; border-collapse:collapse; margin:16px 0; }
    table.details td { padding:8px 0; border-bottom:1px solid #25252f; font-size:13px; }
    table.details td:first-child { color:#8080a0; width:40%; }
  </style>
</head>
<body>
  <div class="wrap">
    <div class="header"><div class="logo">IRONHUB</div></div>
    <div class="body">${content}</div>
    <div class="footer">
      © ${new Date().getFullYear()} IronHub Gym Management · You're receiving this because you have an active account.
    </div>
  </div>
</body>
</html>`;

// ── Email senders ─────────────────────────────────────────────

exports.sendWelcome = async ({ to, firstName, planName }) => {
  const html = base(`
    <h2>Welcome to IronHub, ${firstName}! 🏋️</h2>
    <p>Your account is ready. You're signed up for the <span class="pill">${planName}</span> plan.</p>
    <p>Log in to access your workout plans, track attendance, and connect with your trainer.</p>
    <a href="${process.env.CLIENT_URL}/login" class="btn">GO TO DASHBOARD →</a>
    <p>If you have any questions, just reply to this email — we're here to help.</p>
  `);
  return send(to, 'Welcome to IronHub — Your Gym Account is Ready', html);
};

exports.sendPaymentReminder = async ({ to, firstName, planName, amount, dueDate }) => {
  const html = base(`
    <h2>Payment Reminder</h2>
    <p>Hi ${firstName}, your membership payment is due soon.</p>
    <table class="details">
      <tr><td>Plan</td><td><span class="pill">${planName}</span></td></tr>
      <tr><td>Amount</td><td><strong>$${amount}</strong></td></tr>
      <tr><td>Due Date</td><td>${new Date(dueDate).toLocaleDateString('en-US', { month:'long', day:'numeric', year:'numeric' })}</td></tr>
    </table>
    <p>To avoid interruption to your membership, please make payment at the front desk or contact us.</p>
    <a href="${process.env.CLIENT_URL}/member" class="btn">VIEW MY ACCOUNT →</a>
  `);
  return send(to, `Payment Due — $${amount} for ${planName} Plan`, html);
};

exports.sendMembershipExpiry = async ({ to, firstName, planName, expiryDate }) => {
  const html = base(`
    <h2>Your Membership is Expiring Soon</h2>
    <p>Hi ${firstName}, your <span class="pill">${planName}</span> membership expires on 
       <strong>${new Date(expiryDate).toLocaleDateString('en-US', { month:'long', day:'numeric', year:'numeric' })}</strong>.</p>
    <p>Renew now to keep uninterrupted access to the gym, your trainer, and your workout plan.</p>
    <a href="${process.env.CLIENT_URL}/member" class="btn">RENEW MEMBERSHIP →</a>
  `);
  return send(to, `Your ${planName} Membership Expires Soon`, html);
};

exports.sendWorkoutAssigned = async ({ to, firstName, planName, trainerName }) => {
  const html = base(`
    <h2>New Workout Plan Assigned 💪</h2>
    <p>Hi ${firstName}, your trainer <strong>${trainerName}</strong> has assigned you a new workout plan.</p>
    <table class="details">
      <tr><td>Plan Name</td><td>${planName}</td></tr>
      <tr><td>Trainer</td><td>${trainerName}</td></tr>
    </table>
    <p>Log in to view your exercises, schedule, and track your progress.</p>
    <a href="${process.env.CLIENT_URL}/member" class="btn">VIEW WORKOUT PLAN →</a>
  `);
  return send(to, `New Workout Plan: ${planName}`, html);
};

exports.sendPasswordReset = async ({ to, firstName, resetToken }) => {
  const html = base(`
    <h2>Password Reset Request</h2>
    <p>Hi ${firstName}, we received a request to reset your IronHub password.</p>
    <p>Click the button below within <strong>1 hour</strong> to set a new password.</p>
    <a href="${process.env.CLIENT_URL}/reset-password?token=${resetToken}" class="btn">RESET PASSWORD →</a>
    <p style="margin-top:20px; font-size:12px; color:#8080a0;">If you didn't request this, you can safely ignore this email.</p>
  `);
  return send(to, 'Reset Your IronHub Password', html);
};

// ── Internal send helper ──────────────────────────────────────
async function send(to, subject, html) {
  if (!process.env.SMTP_USER) {
    console.log(`[EMAIL SKIPPED — no SMTP config] To: ${to} | Subject: ${subject}`);
    return { skipped: true };
  }
  try {
    const info = await transporter.sendMail({ from: FROM, to, subject, html });
    console.log(`[EMAIL SENT] To: ${to} | MessageId: ${info.messageId}`);
    return info;
  } catch (err) {
    console.error(`[EMAIL FAILED] To: ${to} | Error: ${err.message}`);
    // Don't throw — email failure shouldn't crash the API
    return { error: err.message };
  }
}
