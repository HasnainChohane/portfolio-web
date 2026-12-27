require('dotenv').config();
const path = require('path');
const express = require('express');
const session = require('express-session');

const content = require('./content');
const store = require('./store');
const { renderPortfolioPage } = require('./page');
const adminRouter = require('./admin');
const { generateReply } = require('./assistant');
const { processContactMessage } = require('./mail');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.use(
  session({
    secret: process.env.SESSION_SECRET || 'portfolio_cms_secret_key',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 1000 * 60 * 60 * 6 // 6 hours
    }
  })
);

// Public Portfolio Page
app.get('/', (req, res) => {
  const data = content.getPortfolioData();
  res.send(renderPortfolioPage(data));
});

// Public JSON API (read-only)
app.get('/api/portfolio', (req, res) => {
  res.json(content.getPortfolioData());
});

// AI Assistant Endpoint
app.post('/api/chat', async (req, res) => {
  try {
    const reply = await generateReply(req.body.message);
    res.json({ reply });
  } catch (err) {
    console.error('Chat error:', err);
    res.status(500).json({ reply: 'Sorry, something went wrong generating a response.' });
  }
});

// Contact Form Endpoint
app.post('/api/contact', async (req, res) => {
  const name = String(req.body.name || '').trim();
  const email = String(req.body.email || '').trim();
  const phone = String(req.body.phone || '').trim();
  const message = String(req.body.message || '').trim();

  if (!name || !email || !message) {
    return res.status(400).json({ ok: false, message: 'Please provide your name, email and message.' });
  }
  if (name.length > 120 || email.length > 254 || phone.length > 50 || message.length > 10000) {
    return res.status(400).json({ ok: false, message: 'One or more fields are too long.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ ok: false, message: 'Please enter a valid email address.' });
  }

  // Save the enquiry before attempting email delivery, so no visitor message is lost.
  const enquiry = store.addEnquiry({ name, email, phone, message });

  try {
    const result = await processContactMessage({ name, email, phone, message });
    const emailStatus = result && result.ok
      ? (result.confirmationSent === false ? 'Owner notified; visitor confirmation failed' : 'Notification processed')
      : 'Saved; email delivery needs attention';
    store.updateEnquiry(enquiry.id, { emailStatus });
    return res.json({
      ok: true,
      message: 'Thank you. Your message has been received.',
      enquiryId: enquiry.id,
      emailStatus
    });
  } catch (err) {
    console.error('Contact email error:', err);
    store.updateEnquiry(enquiry.id, { emailStatus: 'Saved; email delivery failed' });
    return res.json({
      ok: true,
      message: 'Your message was saved. Email confirmation may be delayed.',
      enquiryId: enquiry.id,
      emailStatus: 'Saved; email delivery failed'
    });
  }
});

// Admin CMS Routes
app.use('/admin', adminRouter);

app.listen(PORT, () => {
  console.log(`Portfolio server running at http://localhost:${PORT}`);
  console.log(`Admin dashboard available at http://localhost:${PORT}/admin`);
});
