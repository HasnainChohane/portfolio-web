const express = require('express');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const multer = require('multer');
const router = express.Router();

const content = require('./content');
const store = require('./store');
const { escapeHtml: e, requireAuth } = require('./security');

const uploadRoot = path.join(
  process.env.DATA_DIR || __dirname + '/data',
  'uploads'
);

fs.mkdirSync(uploadRoot, { recursive: true });

const storage = multer.diskStorage({
  destination: (_, __, cb) => cb(null, uploadRoot),
  filename: (_, file, cb) => cb(
    null,
    `${Date.now()}-${crypto.randomBytes(5).toString('hex')}${path.extname(file.originalname).toLowerCase()}`
  )
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_, file, cb) =>
    /^image\/(jpeg|png|webp|gif)$/.test(file.mimetype)
      ? cb(null, true)
      : cb(new Error('File type not allowed'))
});

const page = (title, body) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${e(title)}</title>
<link rel="stylesheet" href="/style.css">


<style>
:root {
  color-scheme: dark;
  --bg: #090909;
  --panel: #121212;
  --panel2: #191919;
  --panel3: #202020;
  --text: #f5f5f5;
  --muted: #a1a1aa;
  --line: #2d2d2d;
  --field: #0d0d0d;
  --accent: #ef4444;
  --accent-hover: #dc2626;
  --shadow: 0 18px 55px rgba(0,0,0,.25);
}

html[data-theme="light"] {
  color-scheme: light;
  --bg: #f4f5f7;
  --panel: #ffffff;
  --panel2: #f8f8fa;
  --panel3: #eeeeF1;
  --text: #18181b;
  --muted: #71717a;
  --line: #e4e4e7;
  --field: #ffffff;
  --accent: #dc2626;
  --accent-hover: #b91c1c;
  --shadow: 0 15px 40px rgba(0,0,0,.055);
}

* {
  box-sizing: border-box;
}

html {
  scroll-behavior: smooth;
  scroll-padding-top: 90px;
}

body.admin-body {
  margin: 0;
  min-height: 100vh;
  background: var(--bg);
  color: var(--text);
  font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif;
  transition: background .25s, color .25s;
}

.admin-body .navbar {
  position: sticky;
  top: 0;
  z-index: 100;
  background: var(--panel);
  border-bottom: 1px solid var(--line);
  box-shadow: 0 5px 25px rgba(0,0,0,.12);
  backdrop-filter: blur(18px);
}

.admin-body .container {
  width: min(1320px, calc(100% - 44px));
  margin-inline: auto;
}

.admin-body .admin-container {
  padding-top: 38px;
  padding-bottom: 80px;
}

.admin-body h1,
.admin-body h2,
.admin-body h3 {
  color: var(--text);
  letter-spacing: -.035em;
}

.admin-body h1 {
  font-size: clamp(1.8rem, 3vw, 2.55rem);
  font-weight: 800;
  margin: 0 0 10px;
}

.admin-body h2 {
  font-size: 1.2rem;
  font-weight: 750;
  margin: 0 0 21px;
}

.admin-body h3 {
  font-size: 1rem;
}

.admin-body p,
.admin-body .muted {
  color: var(--muted);
  line-height: 1.65;
}

.admin-body .admin-header-bar {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 22px;
  margin-bottom: 28px;
}

.admin-body .admin-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 24px;
  align-items: start;
}

.admin-body .admin-col {
  min-width: 0;
}

.admin-body .glass-card,
.admin-body .admin-section,
.admin-body .login-card {
  background: var(--panel);
  border: 1px solid var(--line);
  border-radius: 18px;
  box-shadow: var(--shadow);
}

.admin-body .admin-section {
  padding: 25px;
  margin-bottom: 22px;
  transition: border-color .2s, transform .2s;
}

.admin-body .admin-section:hover {
  border-color: rgba(239,68,68,.35);
}

.admin-body .form-row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.admin-body .form-group {
  margin-bottom: 18px;
  min-width: 0;
}

.admin-body label {
  display: block;
  color: var(--text);
  font-size: .86rem;
  font-weight: 650;
  margin-bottom: 8px;
}

.admin-body input:not([type=checkbox]),
.admin-body textarea,
.admin-body select {
  display: block;
  width: 100%;
  min-height: 47px;
  padding: 12px 14px;
  background: var(--field) !important;
  color: var(--text) !important;
  border: 1px solid var(--line) !important;
  border-radius: 11px !important;
  outline: none;
  font: inherit;
  font-size: .94rem;
  transition: border-color .2s, box-shadow .2s, background .2s;
}

.admin-body textarea {
  min-height: 110px;
  resize: vertical;
  line-height: 1.65;
}

.admin-body input::placeholder,
.admin-body textarea::placeholder {
  color: var(--muted);
  opacity: .8;
}

.admin-body input:focus,
.admin-body textarea:focus,
.admin-body select:focus {
  border-color: var(--accent) !important;
  box-shadow: 0 0 0 3px rgba(239,68,68,.15);
}

.admin-body input[type=checkbox] {
  width: 17px;
  height: 17px;
  accent-color: var(--accent);
  vertical-align: middle;
}

.admin-body .btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 42px;
  padding: 10px 16px;
  border-radius: 10px;
  font-weight: 700;
  cursor: pointer;
  text-decoration: none;
  transition: transform .18s, filter .18s, background .18s;
}

.admin-body .btn:hover {
  transform: translateY(-2px);
  filter: brightness(1.08);
}

.admin-body .btn-primary {
  background: var(--accent) !important;
  border-color: var(--accent) !important;
  color: #fff !important;
  box-shadow: 0 7px 20px rgba(220,38,38,.2);
}

.admin-body .btn-primary:hover {
  background: var(--accent-hover) !important;
}

.admin-body .btn-danger {
  background: #991b1b !important;
  border-color: #991b1b !important;
  color: #fff !important;
}

.admin-body .btn-outline {
  background: transparent;
  color: var(--text);
  border: 1px solid var(--line);
}

.admin-body .btn-sm {
  min-height: 36px;
  padding: 8px 12px;
  font-size: .82rem;
}

.admin-body .full-width {
  width: 100%;
}

.admin-body .stats-row {
  display: flex;
  gap: 11px;
  flex-wrap: wrap;
}

.admin-body .stat-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  background: var(--panel2);
  border: 1px solid var(--line);
  border-radius: 12px;
  padding: 12px 16px;
  color: var(--muted);
  font-size: .87rem;
}

.admin-body .stat-pill strong {
  color: var(--accent);
  font-size: 1.2rem;
  font-weight: 800;
}

.admin-body .admin-project-item {
  background: var(--panel2);
  border: 1px solid var(--line);
  border-radius: 14px;
  padding: 19px;
  margin: 15px 0;
  transition: border-color .2s, transform .2s;
}

.admin-body .admin-project-item:hover {
  border-color: rgba(239,68,68,.4);
  transform: translateY(-2px);
}

.admin-body .enquiry-card {
  position: relative;
  overflow: hidden;
}

.admin-body .enquiry-card::before {
  content: "";
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 3px;
  background: var(--accent);
  opacity: .7;
}

.admin-body .enquiry-topline,
.admin-body .enquiry-bottomline {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
}

.admin-body .enquiry-topline strong {
  font-size: 1rem;
  color: var(--text);
}

.admin-body .enquiry-meta {
  font-size: .8rem;
  overflow-wrap: anywhere;
}

.admin-body .enquiry-message {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  color: var(--text) !important;
  background: var(--panel3);
  border: 1px solid var(--line);
  border-radius: 11px;
  padding: 14px;
  line-height: 1.7;
  margin: 17px 0;
}

.admin-body .enquiry-status {
  display: inline-flex;
  align-items: center;
  border-radius: 999px;
  padding: 6px 11px;
  font-size: .75rem;
  font-weight: 800;
}

.admin-body .enquiry-status.is-unread {
  background: rgba(239,68,68,.14);
  color: #f87171;
  border: 1px solid rgba(239,68,68,.25);
}

.admin-body .enquiry-status.is-read {
  background: rgba(34,197,94,.12);
  color: #22c55e;
  border: 1px solid rgba(34,197,94,.2);
}

.admin-body .btn-group,
.admin-body .admin-item-actions {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 9px;
  flex-wrap: wrap;
}

.admin-body .checkbox-label {
  display: flex;
  align-items: center;
  gap: 9px;
}

.admin-body .alert {
  border-radius: 12px;
  padding: 14px 17px;
  margin: 0 0 22px;
  font-weight: 600;
}

.admin-body .alert.success {
  background: rgba(22,163,74,.12);
  border: 1px solid rgba(22,163,74,.35);
  color: #22c55e;
}

.admin-body .alert.error {
  background: rgba(220,38,38,.12);
  border: 1px solid rgba(220,38,38,.35);
  color: #f87171;
}

.admin-body a {
  color: var(--accent);
}

.admin-body .brand {
  color: var(--text);
  font-size: 1.15rem;
  font-weight: 850;
  letter-spacing: -.04em;
}

.admin-body .theme-toggle {
  border: 1px solid var(--line);
  background: var(--panel2);
  color: var(--text);
  border-radius: 10px;
  padding: 10px 13px;
  cursor: pointer;
  font-weight: 700;
  transition: border-color .2s, background .2s;
}

.admin-body .theme-toggle:hover {
  border-color: var(--accent);
}

.admin-body .login-wrapper {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 24px;
}

.admin-body .login-card {
  width: min(440px, 100%);
  padding: 34px;
}

.admin-body .back-link {
  text-align: center;
  margin-top: 23px;
}

.admin-body .nav-links {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.admin-body [hidden] {
  display: none !important;
}

@media(max-width: 1000px) {
  .admin-body .admin-grid {
    grid-template-columns: 1fr;
  }
}

@media(max-width: 850px) {
  .admin-body .admin-header-bar {
    align-items: flex-start;
    flex-direction: column;
  }

  .admin-body .stats-row {
    width: 100%;
  }
}

@media(max-width: 560px) {
  .admin-body .container {
    width: calc(100% - 24px);
  }

  .admin-body .admin-container {
    padding-top: 25px;
  }

  .admin-body .admin-section {
    padding: 17px;
    border-radius: 14px;
  }

  .admin-body .form-row {
    grid-template-columns: 1fr;
    gap: 0;
  }

  .admin-body .nav-inner {
    gap: 10px;
  }

  .admin-body .nav-links {
    gap: 7px;
  }

  .admin-body .nav-links .btn,
  .admin-body .theme-toggle {
    font-size: .78rem;
    padding: 8px 10px;
  }

  .admin-body .stat-pill {
    padding: 9px 11px;
    font-size: .78rem;
  }

  .admin-body .admin-project-item {
    padding: 14px;
  }

  .admin-body .btn-group .btn {
    flex: 1 1 auto;
  }

  .admin-body .login-card {
    padding: 23px;
  }
}

@media(prefers-reduced-motion: reduce) {
  .admin-body *,
  .admin-body *::before,
  .admin-body *::after {
    transition: none !important;
    scroll-behavior: auto !important;
  }
}
</style>
</head>

<body class="admin-body">

<header class="navbar">
  <div class="container nav-inner">
    <a class="brand" href="/admin">
      Portfolio CMS<span class="dot">.</span>
    </a>

    <nav class="nav-links">
      <a class="btn btn-outline btn-sm" href="/" target="_blank">
        View website
      </a>

      <a class="btn btn-outline btn-sm" href="/social" target="_blank">
        Social page
      </a>

      <button type="button" class="theme-toggle" data-theme-toggle>
        Light / Dark
      </button>

      <form method="post" action="/admin/logout">
        <button class="btn btn-danger btn-sm">Logout</button>
      </form>
    </nav>
  </div>
</header>

<main class="container admin-container">
  ${body}
</main>

<script>
(() => {
  const t = localStorage.getItem('portfolio-theme');

  if (t) {
    document.documentElement.dataset.theme = t;
  }

  document.querySelectorAll('[data-theme-toggle]').forEach(button => {
    button.addEventListener('click', () => {
      const next =
        document.documentElement.dataset.theme === 'light'
          ? 'dark'
          : 'light';

      document.documentElement.dataset.theme = next;
      localStorage.setItem('portfolio-theme', next);
    });
  });
})();
</script>

</body>
</html>`;

const field = (label, name, value = '', type = 'text') => `
<div class="form-group">
  <label>${e(label)}</label>
  <input type="${type}" name="${e(name)}" value="${e(value)}">
</div>`;

const area = (label, name, value = '') => `
<div class="form-group">
  <label>${e(label)}</label>
  <textarea name="${e(name)}" rows="3">${e(value)}</textarea>
</div>`;

// LOGIN
router.get('/login', (req, res) => {
  if (req.session?.isAdmin) {
    return res.redirect('/admin');
  }

  res.send(page('Admin Login', `
    <div class="login-wrapper">
      <section class="glass-card login-card">
        <p class="eyebrow">PRIVATE ACCESS</p>
        <h1>Admin sign in</h1>
        <p class="muted">
          Sign in to manage your portfolio content and media.
        </p>

        ${req.query.error
          ? '<div class="alert error">Incorrect password. Please try again.</div>'
          : ''}

        <form method="post" action="/admin/login">
          ${field('Admin password', 'password', '', 'password')}
          <button class="btn btn-primary full-width">
            Sign in securely
          </button>
        </form>

        <p class="back-link">
          <a href="/">Back to portfolio</a>
        </p>
      </section>
    </div>
  `));
});

// LOGIN SUBMISSION
router.post('/login', async (req, res, next) => {
  const expected = process.env.ADMIN_PASSWORD;

  if (!expected) {
    return res.status(503).send(
      'Admin login is not configured. Set ADMIN_PASSWORD in your environment.'
    );
  }

  if (
    typeof req.body.password !== 'string' ||
    !crypto.timingSafeEqual(
      crypto.createHash('sha256').update(req.body.password).digest(),
      crypto.createHash('sha256').update(expected).digest()
    )
  ) {
    return res.redirect('/admin/login?error=1');
  }

  req.session.regenerate(err => {
    if (err) return next(err);

    req.session.isAdmin = true;

    req.session.save(err2 => {
      if (err2) return next(err2);
      res.redirect('/admin');
    });
  });
});

// LOGOUT
router.post('/logout', (req, res) => {
  req.session.destroy(() => res.redirect('/admin/login'));
});

// DASHBOARD
router.get('/', requireAuth, (req, res) => {
  const d = content.getPortfolioData();
  const p = d.profile || {};

  // CONTACT ENQUIRIES
  const enquiries =
    typeof store.getEnquiries === 'function'
      ? store.getEnquiries()
      : [];

  const unreadEnquiries = enquiries.filter(
    item => !item.read
  ).length;

  const enquiryCards = enquiries.length
    ? enquiries.map(item => `
      <article
        class="admin-project-item enquiry-card"
        data-search="${e([
          item.name,
          item.email,
          item.phone,
          item.message
        ].join(' ').toLowerCase())}"
      >

        <div class="enquiry-head">
          <div>
            <strong>${e(item.name || 'Visitor')}</strong>

            <p class="muted" style="margin:5px 0 0">
              ${e(item.email || '')}
              ${item.phone ? ' · ' + e(item.phone) : ''}
            </p>
          </div>

          <span class="enquiry-status ${item.read ? 'read' : 'unread'}">
            ${item.read ? 'Read' : 'Unread'}
          </span>
        </div>

        <p class="enquiry-message">
          ${e(item.message || '')}
        </p>

        <div class="enquiry-head">
          <small class="muted">
            ${e(
              item.createdAt
                ? new Date(item.createdAt).toLocaleString()
                : 'Date not available'
            )}
          </small>

          <small class="muted">
            Email status: ${e(item.emailStatus || 'Not recorded')}
          </small>
        </div>

        <div class="enquiry-actions" style="margin-top:14px">

          <a
            class="btn btn-outline btn-sm"
            href="mailto:${e(item.email || '')}?subject=${encodeURIComponent('Re: Your portfolio enquiry')}"
          >
            Reply by email
          </a>

          <form
            method="post"
            action="/admin/enquiries/${encodeURIComponent(item.id)}/toggle"
          >
            <button class="btn btn-outline btn-sm" type="submit">
              Mark ${item.read ? 'unread' : 'read'}
            </button>
          </form>

          <form
            method="post"
            action="/admin/enquiries/${encodeURIComponent(item.id)}/delete"
            onsubmit="return confirm('Delete this enquiry?')"
          >
            <button class="btn btn-danger btn-sm" type="submit">
              Delete
            </button>
          </form>

        </div>
      </article>
    `).join('')
    : '<p class="muted">No contact enquiries have been received yet.</p>';

  // PROJECTS
  const projectCards = (d.projects || []).map(x => `
    <article class="admin-project-item">
      <form
        method="post"
        enctype="multipart/form-data"
        action="/admin/projects/update/${e(x.id)}"
      >

        ${x.image
          ? `<img class="admin-thumb" src="${e(x.image)}" alt="Project preview">`
          : ''}

        <div class="form-row">
          ${field('Project title', 'title', x.title)}
          ${field('Tags (comma separated)', 'tags', (x.tags || []).join(', '))}
        </div>

        ${area('Description', 'description', x.description)}

        <div class="form-row">
          ${field('Live demo URL', 'liveUrl', x.liveUrl)}
          ${field('Repository URL', 'repoUrl', x.repoUrl)}
        </div>

        <div class="form-group">
          <label>Replace project image (max 5 MB)</label>
          <input
            type="file"
            name="image"
            accept="image/jpeg,image/png,image/webp,image/gif"
          >
        </div>

        <label class="checkbox-label">
          <input
            type="checkbox"
            name="featured"
            value="true"
            ${x.featured ? 'checked' : ''}
          >
          Featured project
        </label>

        <div class="btn-group">
          <button class="btn btn-primary btn-sm">
            Save project
          </button>

          <button
            class="btn btn-danger btn-sm"
            formaction="/admin/projects/delete/${e(x.id)}"
            formmethod="post"
            formnovalidate
            onclick="return confirm('Delete this project?')"
          >
            Delete
          </button>
        </div>

      </form>
    </article>
  `).join('');

  // CERTIFICATES
  const certs = (d.certificates || []).map(c => `
    <div class="admin-project-item">
      ${c.image
        ? `<img class="admin-thumb" src="${e(c.image)}" alt="Certificate">`
        : ''}

      <strong>${e(c.title)}</strong>
      <p class="muted">${e(c.issuer)} · ${e(c.date)}</p>

      <form method="post" action="/admin/certificates/delete/${e(c.id)}">
        <button
          class="btn btn-danger btn-sm"
          onclick="return confirm('Delete certificate?')"
        >
          Delete
        </button>
      </form>
    </div>
  `).join('');

  // EXPERIENCE
  const experience = (d.experience || []).map(x => `
    <div class="admin-project-item">
      <strong>${e(x.role)}</strong> — ${e(x.company)}
      <p class="muted">${e(x.period)}</p>
      <p>${e(x.description)}</p>

      <form method="post" action="/admin/experience/delete/${e(x.id)}">
        <button class="btn btn-danger btn-sm">Delete</button>
      </form>
    </div>
  `).join('');

  // EDUCATION
  const education = (d.education || []).map(x => `
    <div class="admin-project-item">
      <strong>${e(x.degree)}</strong> — ${e(x.institution)}
      <p class="muted">${e(x.period)} · ${e(x.details)}</p>

      <form method="post" action="/admin/education/delete/${e(x.id)}">
        <button class="btn btn-danger btn-sm">Delete</button>
      </form>
    </div>
  `).join('');

  res.send(page('Admin Dashboard', `

    <div class="admin-header-bar">
      <div>
        <p class="eyebrow">CONTENT MANAGEMENT</p>
        <h1>Portfolio dashboard</h1>
        <p class="muted">
          Manage your public website from one place.
          Saved changes appear on the live portfolio immediately.
        </p>
      </div>

      <div class="stats-row">
        <div class="stat-pill">
          <strong>${d.projects.length}</strong> Projects
        </div>

        <div class="stat-pill">
          <strong>${d.skills.length}</strong> Skills
        </div>

        <div class="stat-pill">
          <strong>${(d.certificates || []).length}</strong> Certificates
        </div>

        <div class="stat-pill">
          <strong>${enquiries.length}</strong> Messages
        </div>

        <div class="stat-pill">
          <strong>${unreadEnquiries}</strong> Unread
        </div>
      </div>
    </div>

    ${req.query.saved
      ? '<div class="alert success">Changes saved successfully.</div>'
      : ''}

    <!-- CONTACT ENQUIRIES -->
    <section class="glass-card admin-section" id="contact-enquiries">

      <div class="admin-header-bar" style="margin:0 0 12px">
        <div>
          <p class="eyebrow">INBOX</p>
          <h2 style="margin:0">Contact form enquiries</h2>
          <p class="muted">
            Read messages sent by visitors, track their status and reply directly.
          </p>
        </div>

        <div class="stats-row">
          <div class="stat-pill">
            <strong>${enquiries.length}</strong> Total
          </div>

          <div class="stat-pill">
            <strong>${unreadEnquiries}</strong> Unread
          </div>
        </div>
      </div>

      <div class="enquiry-search">
        <label for="enquirySearch">Search enquiries</label>

        <input
          id="enquirySearch"
          type="search"
          placeholder="Search name, email, phone or message..."
          oninput="(function(q) {
            document.querySelectorAll('.enquiry-card').forEach(c => {
              c.hidden = !c.dataset.search.includes(q.toLowerCase());
            });
          })(this.value)"
        >
      </div>

      <div id="enquiryList">
        ${enquiryCards}
      </div>

    </section>

    <!-- PROFILE -->
    <section class="glass-card admin-section">
      <h2>Profile &amp; hero</h2>

      <form method="post" enctype="multipart/form-data" action="/admin/profile">

        <div class="form-row">
          ${field('Full name', 'name', p.name)}
          ${field('Professional title', 'role', p.role)}
        </div>

        ${field('Hero tagline', 'tagline', p.tagline)}
        ${area('About biography', 'bio', p.bio)}

        <div class="form-row">
          ${field('Location', 'location', p.location)}
          ${field('Contact email', 'email', p.email, 'email')}
        </div>

        ${field('Availability text', 'availability', p.availability)}

        <div class="form-row">
          ${field('GitHub URL', 'github', p.github, 'url')}
          ${field('LinkedIn URL', 'linkedin', p.linkedin, 'url')}
        </div>

        ${field('Phone / WhatsApp', 'phone', p.phone)}

        <div class="form-row">
          ${field('YouTube channel', 'youtube', p.youtube, 'url')}
          ${field('Instagram', 'instagram', p.instagram, 'url')}
        </div>

        <div class="form-row">
          ${field('Facebook', 'facebook', p.facebook, 'url')}
          ${field('X profile', 'x', p.x, 'url')}
        </div>

        ${field('Website URL', 'website', p.website, 'url')}

        <div class="form-group">
          <label>Profile photo (max 5 MB)</label>

          ${p.photo
            ? `<img class="admin-thumb" src="${e(p.photo)}" alt="Profile photo">`
            : ''}

          <input
            type="file"
            name="image"
            accept="image/jpeg,image/png,image/webp,image/gif"
          >
        </div>

        <button class="btn btn-primary">Save profile</button>
      </form>
    </section>

    <!-- SKILLS -->
    <section class="glass-card admin-section">
      <h2>Skills</h2>

      <form method="post" action="/admin/skills">
        ${area('Comma-separated skills', 'skills', (d.skills || []).join(', '))}
        <button class="btn btn-primary">Save skills</button>
      </form>
    </section>

    <!-- ADD PROJECT -->
    <section class="glass-card admin-section">
      <h2>Add a project</h2>

      <form
        method="post"
        enctype="multipart/form-data"
        action="/admin/projects/add"
      >

        <div class="form-row">
          ${field('Project title', 'title')}
          ${field('Tags (comma separated)', 'tags')}
        </div>

        ${area('Description', 'description')}

        <div class="form-row">
          ${field('Live demo URL', 'liveUrl', 'https://', 'url')}
          ${field('Repository URL', 'repoUrl', 'https://', 'url')}
        </div>

        <div class="form-group">
          <label>Project image (max 5 MB)</label>
          <input
            type="file"
            name="image"
            accept="image/jpeg,image/png,image/webp,image/gif"
          >
        </div>

        <label class="checkbox-label">
          <input type="checkbox" name="featured" value="true">
          Featured project
        </label>

        <p>
          <button class="btn btn-primary">Add project</button>
        </p>
      </form>
    </section>

    <!-- MANAGE PROJECTS -->
    <section class="glass-card admin-section">
      <h2>Manage projects (${d.projects.length})</h2>
      ${projectCards || '<p class="muted">No projects yet.</p>'}
    </section>

    <!-- CERTIFICATES -->
    <section class="glass-card admin-section">
      <h2>Add certificate</h2>

      <form
        method="post"
        enctype="multipart/form-data"
        action="/admin/certificates/add"
      >
        ${field('Certificate name', 'title')}
        ${field('Issuing organisation', 'issuer')}
        ${field('Issue date', 'date', '2026')}
        ${field('Credential URL', 'credentialUrl', 'https://', 'url')}

        <div class="form-group">
          <label>Certificate image (max 5 MB)</label>
          <input
            type="file"
            name="image"
            accept="image/jpeg,image/png,image/webp,image/gif"
          >
        </div>

        <button class="btn btn-primary">Upload certificate</button>
      </form>

      <h3 class="subheading">Published certificates</h3>
      ${certs || '<p class="muted">No certificates uploaded.</p>'}
    </section>

    <!-- SOCIAL UPDATES -->
    <section class="glass-card admin-section">
      <h2>Social page updates</h2>

      <p class="muted">
        Add your latest posts, project announcements or videos.
        They appear at /social. This CMS supports manually curated posts.
      </p>

      <form
        method="post"
        enctype="multipart/form-data"
        action="/admin/social/add"
      >
        ${field('Post title', 'title')}
        ${area('Post text / caption', 'text')}
        ${field('Original post or video URL', 'url', 'https://', 'url')}

        <div class="form-group">
          <label>Post image / thumbnail (max 5 MB)</label>
          <input
            type="file"
            name="image"
            accept="image/jpeg,image/png,image/webp,image/gif"
          >
        </div>

        <button class="btn btn-primary">Publish update</button>
      </form>

      ${(d.socialPosts || []).map(post => `
        <div class="admin-project-item">
          ${post.image
            ? `<img class="admin-thumb" src="${e(post.image)}" alt="Post image">`
            : ''}

          <strong>${e(post.title)}</strong>
          <p class="muted">${e(post.date || '')}</p>
          <p>${e(post.text)}</p>

          <form method="post" action="/admin/social/delete/${e(post.id)}">
            <button class="btn btn-danger btn-sm">Delete update</button>
          </form>
        </div>
      `).join('') || '<p class="muted">No social updates yet.</p>'}
    </section>

    <!-- EMAIL -->
    <section class="glass-card admin-section">
      <h2>Contact email delivery</h2>

      <p class="muted">
        Configure SMTP environment variables in your hosting dashboard.
        Never put your email password in this form or public code.
      </p>

      <p>
        Required:
        <code>SMTP_HOST</code>,
        <code>SMTP_PORT</code>,
        <code>SMTP_USER</code>,
        <code>SMTP_PASS</code>,
        <code>CONTACT_TO</code>.
      </p>
    </section>

    <!-- EXPERIENCE -->
    <section class="glass-card admin-section">
      <h2>Experience</h2>

      <form method="post" action="/admin/experience/add">
        ${field('Role', 'role')}
        ${field('Company / organisation', 'company')}
        ${field('Period', 'period', '2025 – Present')}
        ${area('Description', 'description')}

        <button class="btn btn-primary">Add experience</button>
      </form>

      ${experience}
    </section>

    <!-- EDUCATION -->
    <section class="glass-card admin-section">
      <h2>Education</h2>

      <form method="post" action="/admin/education/add">
        ${field('Degree / programme', 'degree')}
        ${field('Institution', 'institution')}
        ${field('Period', 'period')}
        ${field('Details / grade', 'details')}

        <button class="btn btn-primary">Add education</button>
      </form>

      ${education}
    </section>

    <p class="muted">
      Tip: deploy with a persistent disk mounted to DATA_DIR.
      Uploaded media and portfolio content are stored there.
    </p>

  `));
});

// UPDATE PROFILE
router.post('/profile', requireAuth, upload.single('image'), (req, res) => {
  const updates = { ...req.body };

  if (req.file) {
    updates.photo = `/uploads/${req.file.filename}`;
  }

  content.updateProfile(updates);
  res.redirect('/admin?saved=1');
});

// UPDATE SKILLS
router.post('/skills', requireAuth, (req, res) => {
  content.updateSkills(req.body.skills);
  res.redirect('/admin?saved=1');
});

// ADD PROJECT
router.post('/projects/add', requireAuth, upload.single('image'), (req, res) => {
  content.addProject({
    ...req.body,
    image: req.file ? `/uploads/${req.file.filename}` : ''
  });

  res.redirect('/admin?saved=1');
});

// UPDATE PROJECT
router.post('/projects/update/:id', requireAuth, upload.single('image'), (req, res) => {
  const update = {
    ...req.body,
    featured: req.body.featured === 'true'
  };

  if (req.file) {
    update.image = `/uploads/${req.file.filename}`;
  }

  content.updateProject(req.params.id, update);
  res.redirect('/admin?saved=1');
});

// DELETE PROJECT
router.post('/projects/delete/:id', requireAuth, (req, res) => {
  content.deleteProject(req.params.id);
  res.redirect('/admin?saved=1');
});

// ADD CERTIFICATE
router.post('/certificates/add', requireAuth, upload.single('image'), (req, res) => {
  content.addCertificate({
    ...req.body,
    image: req.file ? `/uploads/${req.file.filename}` : ''
  });

  res.redirect('/admin?saved=1');
});

// DELETE CERTIFICATE
router.post('/certificates/delete/:id', requireAuth, (req, res) => {
  content.deleteCertificate(req.params.id);
  res.redirect('/admin?saved=1');
});

// ADD SOCIAL POST
router.post('/social/add', requireAuth, upload.single('image'), (req, res) => {
  content.addSocialPost({
    ...req.body,
    image: req.file ? `/uploads/${req.file.filename}` : ''
  });

  res.redirect('/admin?saved=1');
});

// DELETE SOCIAL POST
router.post('/social/delete/:id', requireAuth, (req, res) => {
  content.deleteSocialPost(req.params.id);
  res.redirect('/admin?saved=1');
});

// MARK CONTACT ENQUIRY READ / UNREAD
router.post('/enquiries/:id/toggle', requireAuth, (req, res) => {
  if (
    typeof store.getEnquiries === 'function' &&
    typeof store.updateEnquiry === 'function'
  ) {
    const item = (store.getEnquiries() || []).find(
      x => String(x.id) === String(req.params.id)
    );

    if (item) {
      store.updateEnquiry(req.params.id, {
        read: !item.read
      });
    }
  }

  res.redirect('/admin#contact-enquiries');
});

// DELETE CONTACT ENQUIRY
router.post('/enquiries/:id/delete', requireAuth, (req, res) => {
  if (typeof store.deleteEnquiry === 'function') {
    store.deleteEnquiry(req.params.id);
  }

  res.redirect('/admin#contact-enquiries');
});

// EXPERIENCE AND EDUCATION
for (const [key, fields] of [
  ['experience', ['role', 'company', 'period', 'description']],
  ['education', ['degree', 'institution', 'period', 'details']]
]) {
  router.post(`/${key}/add`, requireAuth, (req, res) => {
    const d = content.getPortfolioData();

    d[key].unshift({
      id: `${key}-${Date.now()}`,
      ...Object.fromEntries(
        fields.map(f => [f, String(req.body[f] || '').trim()])
      )
    });

    content.saveCollection(key, d[key]);
    res.redirect('/admin?saved=1');
  });

  router.post(`/${key}/delete/:id`, requireAuth, (req, res) => {
    const d = content.getPortfolioData();

    content.saveCollection(
      key,
      d[key].filter(x => x.id !== req.params.id)
    );

    res.redirect('/admin?saved=1');
  });
}

module.exports = router;