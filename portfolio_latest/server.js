require('dotenv').config();
const path = require('path');
const fs = require('fs');
const express = require('express');
const session = require('express-session');
const FileStore = require('session-file-store')(session);
const content = require('./content');
const { renderPortfolioPage } = require('./page');
const adminRouter = require('./admin');
const { generateReply } = require('./assistant');
const { processContactMessage } = require('./mail');

const app = express();
const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = path.resolve(process.env.DATA_DIR || path.join(__dirname, 'data'));
if (process.env.NODE_ENV === 'production') {
  if (!process.env.ADMIN_PASSWORD || process.env.ADMIN_PASSWORD.length < 12) throw new Error('Set a unique ADMIN_PASSWORD of at least 12 characters.');
  if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32) throw new Error('Set SESSION_SECRET to a random value of at least 32 characters.');
  app.set('trust proxy', 1);
}
fs.mkdirSync(path.join(DATA_DIR, 'sessions'), { recursive: true });
fs.mkdirSync(path.join(DATA_DIR, 'uploads'), { recursive: true });
app.disable('x-powered-by');
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(express.static(path.join(__dirname, 'public'), { maxAge: process.env.NODE_ENV === 'production' ? '1d' : 0 }));
app.use('/uploads', express.static(path.join(DATA_DIR, 'uploads'), { maxAge: '7d', immutable: true }));
app.use(session({
  store: new FileStore({ path: path.join(DATA_DIR, 'sessions'), ttl: 60 * 60 * 8, retries: 0 }),
  name: 'portfolio.sid', secret: process.env.SESSION_SECRET || 'development-only-change-this-session-secret-123456789',
  resave: false, saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', maxAge: 1000 * 60 * 60 * 8 }
}));
app.get('/', (req, res) => res.send(renderPortfolioPage(content.getPortfolioData())));
app.get('/api/portfolio', (req, res) => res.json(content.getPortfolioData()));
app.post('/api/chat', async (req, res) => { try { res.json({ reply: await generateReply(req.body.message) }); } catch (err) { console.error('Chat error:', err); res.status(500).json({ reply: 'Sorry, something went wrong generating a response.' }); } });
app.post('/api/contact', async (req, res) => { const result = await processContactMessage(req.body || {}); res.status(result.ok ? 200 : 400).json(result); });
app.get('/social', (req, res) => { const d=content.getPortfolioData(); res.send(require('./page').renderSocialPage(d)); });
app.use('/admin', adminRouter);
app.use((err, req, res, next) => { console.error(err); if (err.code === 'LIMIT_FILE_SIZE') return res.status(413).send('Image is too large. Maximum size is 5 MB.'); if (err instanceof require('multer').MulterError || err.message === 'File type not allowed') return res.status(400).send('Please upload a supported image: JPG, PNG, WEBP or GIF.'); res.status(500).send('Something went wrong. Please try again.'); });
app.listen(PORT, '0.0.0.0', () => console.log(`Portfolio running on port ${PORT}. Admin: /admin/login`));
