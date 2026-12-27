// Contact notifications through Resend. The original message is saved locally even if delivery fails.
const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[char]));

module.exports = async function sendMail({ name, email, message, date }) {
  const { RESEND_API_KEY, MAIL_TO, MAIL_FROM } = process.env;
  if (!RESEND_API_KEY || !MAIL_TO) return "not-configured";

  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeMessage = escapeHtml(message).replace(/\r?\n/g, "<br>");
  const text = `New portfolio contact message\n\nName: ${name}\nEmail: ${email}\nReceived: ${date || new Date().toISOString()}\n\nMessage:\n${message}\n\nReply directly to this email to contact ${name}.`;

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: MAIL_FROM || "Portfolio <onboarding@resend.dev>",
        to: [MAIL_TO],
        reply_to: email,
        subject: `New portfolio enquiry from ${name}`,
        text,
        html: `<div style="font-family:Arial,sans-serif;max-width:620px;margin:auto;color:#182033"><div style="padding:24px;background:#111827;color:#fff;border-radius:14px 14px 0 0"><p style="margin:0 0 8px;color:#a5b4fc;font-size:12px;letter-spacing:2px">PORTFOLIO CONTACT</p><h1 style="font-size:22px;margin:0">You have a new message</h1></div><div style="padding:24px;border:1px solid #e5e7eb;border-top:0;border-radius:0 0 14px 14px"><p><strong>Name:</strong> ${safeName}</p><p><strong>Email:</strong> <a href="mailto:${safeEmail}">${safeEmail}</a></p><p><strong>Received:</strong> ${escapeHtml(date || new Date().toISOString())}</p><hr style="border:0;border-top:1px solid #e5e7eb;margin:20px 0"><p style="font-weight:bold">Message</p><p style="line-height:1.7">${safeMessage}</p><p style="color:#64748b;font-size:12px;margin-top:24px">Reply to this email to respond directly to the sender.</p></div></div>`
      }),
      signal: AbortSignal.timeout(12000)
    });
    if (response.ok) return "sent";
    console.error("Email provider returned:", response.status, (await response.text()).slice(0, 500));
  } catch (error) {
    console.error("Email delivery failed:", error.message);
  }
  return "failed";
};
