const nodemailer = require('nodemailer');
const net = require('node:net');
const contactStore = require('./contactStore');

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

function getSmtpTransport() {
  const host = (process.env.SMTP_HOST || '').trim();
  const user = (process.env.SMTP_USER || '').trim();
  const pass = (process.env.SMTP_PASS || '').trim();
  if (!host || !user || !pass) return null;
  if (host.includes('@') || /\s/.test(host) || (!net.isIP(host) && !host.includes('.'))) {
    throw new Error('Invalid SMTP_HOST. Use a mail server hostname such as smtp.gmail.com, not an email address.');
  }
  return nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT || 587),
    secure: String(process.env.SMTP_SECURE || 'false').toLowerCase() === 'true',
    auth: { user, pass },
  });
}

async function sendWithResend({ from, to, replyTo, subject, text, html }) {
  const apiKey = (process.env.RESEND_API_KEY || '').trim();
  if (!apiKey) return false;
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to: [to], reply_to: replyTo, subject, text, html }),
    signal: AbortSignal.timeout(15000),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(`Resend email error (${response.status}): ${result.message || result.name || 'Request failed'}`);
  return true;
}

async function sendMail(message) {
  if (process.env.RESEND_API_KEY && process.env.RESEND_API_KEY.trim()) {
    await sendWithResend(message);
    return;
  }
  const transport = getSmtpTransport();
  if (!transport) throw new Error('Configure RESEND_API_KEY or SMTP_HOST, SMTP_USER and SMTP_PASS.');
  await transport.sendMail(message);
}

function visitorConfirmationHtml({ name }) {
  const safeName = escapeHtml(name);
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
  <body style="margin:0;padding:0;background:#f4f4f5;font-family:Arial,Helvetica,sans-serif;color:#18181b">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f4f4f5;padding:34px 12px"><tr><td align="center">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;background:#fff;border:1px solid #e4e4e7;border-radius:18px;overflow:hidden">
        <tr><td style="height:7px;background:#e11d36;font-size:0;line-height:0">&nbsp;</td></tr>
        <tr><td style="padding:34px 38px 12px"><div style="font-size:12px;letter-spacing:3px;font-weight:700;color:#e11d36">MESSAGE RECEIVED</div>
          <h1 style="margin:15px 0 12px;font-size:28px;line-height:1.25;color:#18181b">Thanks for reaching out, ${safeName}.</h1>
          <p style="margin:0;color:#52525b;font-size:15px;line-height:1.8">I've received your message through my portfolio. Thanks for taking the time to get in touch.</p>
        </td></tr>
        <tr><td style="padding:16px 38px 28px"><div style="background:#fff5f6;border:1px solid #ffe0e4;border-radius:12px;padding:18px 20px">
          <p style="margin:0 0 7px;color:#b91c31;font-size:12px;font-weight:700;letter-spacing:1.4px">WHAT HAPPENS NEXT?</p>
          <p style="margin:0;color:#3f3f46;font-size:14px;line-height:1.75">I'll review your enquiry and reply to this email as soon as I can. If your message is about a project, feel free to share any additional details by replying to this email.</p>
        </div>
        <p style="margin:25px 0 0;color:#3f3f46;font-size:15px;line-height:1.7">Best regards,<br><strong style="color:#18181b">Hasnain Maqsood</strong><br><span style="color:#71717a;font-size:13px">Software Engineering · AI &amp; Machine Learning</span></p></td></tr>
        <tr><td style="padding:18px 38px;background:#18181b;color:#a1a1aa;font-size:11px;line-height:1.7">This is an automatic confirmation that your portfolio enquiry was received. Please reply directly to this email if you need to add anything.</td></tr>
      </table><p style="margin:16px 0 0;color:#a1a1aa;font-size:11px">© ${new Date().getFullYear()} Hasnain Maqsood</p>
    </td></tr></table></body></html>`;
}

function ownerNotificationHtml({ name, email, phone, message }) {
  return `<!doctype html><html lang="en"><body style="margin:0;padding:24px;background:#f4f4f5;font-family:Arial,Helvetica,sans-serif;color:#18181b">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:650px;margin:auto;background:#fff;border:1px solid #e4e4e7;border-radius:14px;overflow:hidden">
  <tr><td style="padding:24px 28px;background:#18181b;color:#fff;border-top:6px solid #e11d36"><div style="font-size:11px;letter-spacing:2px;color:#ff7180;font-weight:bold">NEW PORTFOLIO ENQUIRY</div><h1 style="font-size:23px;margin:10px 0 0">You have a new message</h1></td></tr>
  <tr><td style="padding:26px 28px"><p style="margin:0 0 8px"><strong>Name:</strong> ${escapeHtml(name)}</p><p style="margin:0 0 8px"><strong>Email:</strong> <a href="mailto:${escapeHtml(email)}" style="color:#d71935">${escapeHtml(email)}</a></p><p style="margin:0 0 18px"><strong>Phone:</strong> ${escapeHtml(phone)}</p><div style="padding:18px;background:#f7f7f8;border-left:4px solid #e11d36;border-radius:8px"><div style="font-size:11px;letter-spacing:1px;color:#71717a;font-weight:bold;margin-bottom:8px">MESSAGE</div><div style="white-space:pre-wrap;line-height:1.7;color:#27272a">${escapeHtml(message)}</div></div><p style="margin:20px 0 0;color:#71717a;font-size:12px">Reply directly to this email to contact the visitor.</p></td></tr></table></body></html>`;
}

async function processContactMessage({ name, email, phone, message }) {
  if (![name, email, phone, message].every(v => typeof v === 'string' && v.trim())) {
    return { ok: false, error: 'Name, email, contact number and message are required.' };
  }
  name = name.trim(); email = email.trim(); phone = phone.trim(); message = message.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: 'Please enter a valid email address.' };
  if (name.length > 100 || email.length > 160 || phone.length > 40 || message.length > 5000) return { ok: false, error: 'One or more fields are too long. Please shorten your message and try again.' };

  // Save the visitor enquiry first. The admin dashboard remains the source of truth if mail is unavailable.
  const savedMessage = contactStore.addMessage({ name, email, phone, message });
  const to = (process.env.MAIL_TO || process.env.CONTACT_TO || process.env.SMTP_USER || '').trim();
  const from = (process.env.RESEND_API_KEY && process.env.RESEND_API_KEY.trim()
    ? (process.env.MAIL_FROM || '').trim()
    : (process.env.SMTP_USER || '').trim());

  if (!to || !from) {
    contactStore.updateEmailStatus(savedMessage.id, 'not-configured');
    contactStore.updateConfirmationStatus(savedMessage.id, 'not-configured');
    return { ok: true, message: 'Your enquiry has been saved. Email notifications are not configured yet.' };
  }

  let ownerSent = false;
  let visitorSent = false;

  try {
    await sendMail({
      from, to, replyTo: email,
      subject: `New portfolio enquiry from ${name}`,
      text: `Name: ${name}\nEmail: ${email}\nPhone: ${phone}\n\nMessage:\n${message}`,
      html: ownerNotificationHtml({ name, email, phone, message }),
    });
    ownerSent = true;
    contactStore.updateEmailStatus(savedMessage.id, 'sent');
  } catch (error) {
    console.error('Owner contact notification failed:', error.message || error);
    contactStore.updateEmailStatus(savedMessage.id, 'failed');
  }

  // Always attempt the visitor acknowledgement independently. A failure notifying the owner
  // must not prevent the visitor from receiving a confirmation email.
  try {
    await sendMail({
      from, to: email, replyTo: to,
      subject: 'Thanks for contacting Hasnain — message received',
      text: `Hi ${name},\n\nThanks for reaching out through my portfolio. I've received your message and will review it. I'll reply as soon as I can.\n\nBest regards,\nHasnain Maqsood\nSoftware Engineering | AI & Machine Learning`,
      html: visitorConfirmationHtml({ name }),
    });
    visitorSent = true;
    contactStore.updateConfirmationStatus(savedMessage.id, 'sent');
  } catch (error) {
    console.error('Visitor confirmation email failed:', error.message || error);
    contactStore.updateConfirmationStatus(savedMessage.id, 'failed');
  }

  if (ownerSent && visitorSent) {
    return { ok: true, message: 'Your message has been sent. A confirmation email is on its way to your inbox.' };
  }
  if (visitorSent && !ownerSent) {
    return { ok: true, message: 'Your message is saved and a confirmation email was sent to you. The portfolio owner notification could not be delivered.' };
  }
  if (ownerSent && !visitorSent) {
    return { ok: true, message: 'Your message has been delivered. I have received your enquiry, but the confirmation email could not be sent.' };
  }
  return { ok: true, message: 'Your enquiry is safely saved in the admin dashboard, but both email notifications failed.' };
}

module.exports = { processContactMessage };
