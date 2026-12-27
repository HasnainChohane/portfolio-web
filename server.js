
require('dotenv').config();

const path = require('path');
const fs = require('fs');
const express = require('express');
const session = require('express-session');
const FileStore = require('session-file-store')(session);

// =====================================================
// APPLICATION CONFIGURATION
// =====================================================

const app = express();

const PORT = Number(process.env.PORT || 3000);

const IS_VERCEL = Boolean(process.env.VERCEL);

// Vercel only provides temporary writable storage in /tmp.
// Locally, continue using the project's data directory.
const DATA_DIR = path.resolve(
  process.env.DATA_DIR ||
  (
    IS_VERCEL
      ? path.join('/tmp', 'portfolio-data')
      : path.join(__dirname, 'data')
  )
);

// IMPORTANT:
// Set DATA_DIR before importing content.js and store.js.
process.env.DATA_DIR = DATA_DIR;

// =====================================================
// CREATE DATA DIRECTORIES
// =====================================================

try {
  fs.mkdirSync(DATA_DIR, {
    recursive: true
  });

  fs.mkdirSync(
    path.join(DATA_DIR, 'sessions'),
    { recursive: true }
  );

  fs.mkdirSync(
    path.join(DATA_DIR, 'uploads'),
    { recursive: true }
  );

} catch (error) {
  console.error('Unable to create data directories:', error);
  throw error;
}

// =====================================================
// IMPORT APPLICATION MODULES
// =====================================================

const content = require('./content');
const store = require('./store');

const { renderPortfolioPage } = require('./page');
const adminRouter = require('./admin');

const { generateReply } = require('./assistant');
const { processContactMessage } = require('./mail');

// =====================================================
// PRODUCTION SECURITY
// =====================================================

if (process.env.NODE_ENV === 'production') {

  if (
    !process.env.ADMIN_PASSWORD ||
    process.env.ADMIN_PASSWORD.length < 12
  ) {
    throw new Error(
      'Set a unique ADMIN_PASSWORD of at least 12 characters.'
    );
  }

  if (
    !process.env.SESSION_SECRET ||
    process.env.SESSION_SECRET.length < 32
  ) {
    throw new Error(
      'Set SESSION_SECRET to a random value of at least 32 characters.'
    );
  }

  app.set('trust proxy', 1);
}

// =====================================================
// GENERAL MIDDLEWARE
// =====================================================

app.disable('x-powered-by');

app.use(express.json({
  limit: '1mb'
}));

app.use(express.urlencoded({
  extended: true,
  limit: '1mb'
}));

// =====================================================
// STATIC FILES
// =====================================================

app.use(
  express.static(
    path.join(__dirname, 'public'),
    {
      maxAge: IS_VERCEL
        ? 0
        : (
            process.env.NODE_ENV === 'production'
              ? '1d'
              : 0
          )
    }
  )
);

// Uploaded files are served from the configured data directory.
app.use(
  '/uploads',
  express.static(
    path.join(DATA_DIR, 'uploads'),
    {
      maxAge: IS_VERCEL ? 0 : '7d',
      immutable: !IS_VERCEL
    }
  )
);

// =====================================================
// SESSION CONFIGURATION
// =====================================================

app.use(
  session({
    store: new FileStore({
      path: path.join(DATA_DIR, 'sessions'),
      ttl: 60 * 60 * 8,
      retries: 0
    }),

    name: 'portfolio.sid',

    secret:
      process.env.SESSION_SECRET ||
      'development-only-change-this-session-secret-123456789',

    resave: false,

    saveUninitialized: false,

    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 1000 * 60 * 60 * 8
    }
  })
);

// =====================================================
// HOME PAGE
// =====================================================

app.get('/', (req, res) => {
  try {
    const portfolioData = content.getPortfolioData();

    res.send(
      renderPortfolioPage(portfolioData)
    );

  } catch (error) {
    console.error('Homepage error:', error);

    res.status(500).send(
      'Unable to load portfolio.'
    );
  }
});

// =====================================================
// PORTFOLIO API
// =====================================================

app.get('/api/portfolio', (req, res) => {
  try {
    res.json(
      content.getPortfolioData()
    );

  } catch (error) {
    console.error('Portfolio API error:', error);

    res.status(500).json({
      ok: false,
      message: 'Unable to load portfolio data.'
    });
  }
});

// =====================================================
// AI CHAT API
// =====================================================

app.post('/api/chat', async (req, res) => {
  try {
    const message = String(
      req.body?.message || ''
    ).trim();

    if (!message) {
      return res.status(400).json({
        reply: 'Please enter a message.'
      });
    }

    const reply = await generateReply(message);

    res.json({
      reply
    });

  } catch (error) {
    console.error('Chat error:', error);

    res.status(500).json({
      reply: 'Sorry, something went wrong generating a response.'
    });
  }
});

// =====================================================
// CONTACT FORM API
// SAVE ENQUIRIES + SEND EMAILS
// =====================================================

app.post('/api/contact', async (req, res) => {

  const name = String(
    req.body?.name || ''
  ).trim();

  const email = String(
    req.body?.email || ''
  ).trim();

  const phone = String(
    req.body?.phone || ''
  ).trim();

  const message = String(
    req.body?.message || ''
  ).trim();

  // Validate required fields.
  if (!name || !email || !message) {
    return res.status(400).json({
      ok: false,
      message: 'Name, email and message are required.'
    });
  }

  // Validate email.
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({
      ok: false,
      message: 'Please enter a valid email address.'
    });
  }

  try {

    // Save the enquiry first.
    const enquiry = store.addEnquiry({
      name,
      email,
      phone,
      message
    });

    let emailStatus = 'Saved; email not configured';

    // Process notification and confirmation emails.
    try {

      const result = await processContactMessage({
        name,
        email,
        phone,
        message
      });

      emailStatus = result && result.ok
        ? 'Notification processed'
        : 'Saved; email delivery needs attention';

      if (
        result &&
        result.confirmationSent === false
      ) {
        emailStatus =
          'Owner notified; visitor confirmation failed';
      }

    } catch (emailError) {

      console.error(
        'Contact email error:',
        emailError
      );

      emailStatus = 'Saved; email delivery failed';
    }

    // Update the saved enquiry's email status.
    store.updateEnquiry(enquiry.id, {
      emailStatus
    });

    return res.json({
      ok: true,
      message: 'Your message has been received successfully.',
      enquiryId: enquiry.id,
      emailStatus
    });

  } catch (error) {

    console.error(
      'Contact form saving error:',
      error
    );

    return res.status(500).json({
      ok: false,
      message: 'Unable to save your message. Please try again.'
    });
  }
});

// =====================================================
// SOCIAL MEDIA PAGE
// =====================================================

app.get('/social', (req, res) => {

  try {
    const data = content.getPortfolioData();

    res.send(
      require('./page').renderSocialPage(data)
    );

  } catch (error) {

    console.error('Social page error:', error);

    res.status(500).send(
      'Unable to load social media page.'
    );
  }
});

// =====================================================
// ADMIN DASHBOARD
// =====================================================

app.use('/admin', adminRouter);

// =====================================================
// HEALTH CHECK
// =====================================================

app.get('/health', (req, res) => {
  res.json({
    ok: true,
    application: 'Portfolio CMS',
    environment: IS_VERCEL ? 'Vercel' : 'Local',
    storage: IS_VERCEL ? 'Temporary filesystem' : 'Local filesystem'
  });
});

// =====================================================
// ERROR HANDLING
// =====================================================

app.use((err, req, res, next) => {

  console.error('Application error:', err);

  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).send(
      'Image is too large. Maximum size is 5 MB.'
    );
  }

  if (
    err instanceof require('multer').MulterError ||
    err.message === 'File type not allowed'
  ) {
    return res.status(400).send(
      'Please upload a supported image: JPG, PNG, WEBP or GIF.'
    );
  }

  res.status(500).send(
    'Something went wrong. Please try again.'
  );
});

// =====================================================
// START SERVER
// =====================================================

if (!IS_VERCEL) {

  app.listen(PORT, '0.0.0.0', () => {
    console.log(
      `Portfolio running on port ${PORT}.`
    );

    console.log(
      `Admin: http://localhost:${PORT}/admin/login`
    );

    console.log(
      `Data directory: ${DATA_DIR}`
    );
  });

}

// Export Express app for Vercel.
module.exports = app;
