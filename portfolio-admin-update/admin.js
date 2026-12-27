const express = require('express');
const router = express.Router();
const content = require('./content');
const store = require('./store');
const { escapeHtml, requireAuth } = require('./security');

const adminStyles = `
:root {
  color-scheme: dark;
  --bg: #090909;
  --panel: #141414;
  --panel2: #1b1b1b;
  --text: #f5f5f5;
  --muted: #a1a1aa;
  --line: #303030;
  --field: #101010;
  --accent: #ef4444;
  --shadow: 0 18px 55px rgba(0,0,0,.28);
}

html[data-theme="light"] {
  color-scheme: light;
  --bg: #f5f6f8;
  --panel: #ffffff;
  --panel2: #f8fafc;
  --text: #171717;
  --muted: #64748b;
  --line: #e2e8f0;
  --field: #ffffff;
  --accent: #dc2626;
  --shadow: 0 16px 45px rgba(15,23,42,.07);
}

* { box-sizing: border-box; }

body.admin-body {
  margin: 0;
  background: var(--bg);
  color: var(--text);
  min-height: 100vh;
  font-family: Inter, Arial, sans-serif;
  transition: background .25s, color .25s;
}

.admin-body .navbar {
  background: var(--panel);
  border-bottom: 1px solid var(--line);
  position: sticky;
  top: 0;
  z-index: 10;
  backdrop-filter: blur(16px);
}

.admin-body .container {
  width: min(1240px, calc(100% - 36px));
  margin-inline: auto;
}

.admin-body .admin-container {
  padding-top: 34px;
  padding-bottom: 70px;
}

.admin-body h1,
.admin-body h2,
.admin-body h3 {
  color: var(--text);
  letter-spacing: -.035em;
}

.admin-body h1 {
  font-size: clamp(1.8rem, 3vw, 2.5rem);
  margin: 0 0 8px;
}

.admin-body h2 {
  font-size: 1.15rem;
  margin: 0 0 20px;
}

.admin-body p,
.admin-body .muted {
  color: var(--muted);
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
  padding: 24px;
  margin-bottom: 20px;
}

.admin-body .admin-header-bar {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 24px;
}

.admin-body .admin-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 22px;
  align-items: start;
}

.admin-body .admin-col { min-width: 0; }

.admin-body .form-row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 15px;
}

.admin-body .form-group {
  margin-bottom: 17px;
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
  min-height: 46px;
  padding: 12px 14px;
  background: var(--field) !important;
  color: var(--text) !important;
  border: 1px solid var(--line) !important;
  border-radius: 11px !important;
  outline: none;
  font: inherit;
  font-size: .94rem;
  transition: border-color .2s, box-shadow .2s;
}

.admin-body textarea {
  min-height: 105px;
  resize: vertical;
  line-height: 1.55;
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
  box-shadow: 0 0 0 3px rgba(239,68,68,.17);
}

.admin-body input[type=checkbox] {
  accent-color: var(--accent);
  width: 17px;
  height: 17px;
  vertical-align: middle;
}

.admin-body .btn {
  border-radius: 10px;
  min-height: 42px;
  font-weight: 700;
  transition: transform .18s, filter .18s;
}

.admin-body .btn:hover {
  transform: translateY(-1px);
  filter: brightness(1.06);
}

.admin-body .btn-primary {
  background: var(--accent) !important;
  border-color: var(--accent) !important;
  color: #fff !important;
  box-shadow: 0 7px 18px rgba(220,38,38,.18);
}

.admin-body .btn-danger {
  background: #991b1b !important;
  color: #fff !important;
  border-color: #991b1b !important;
}

.admin-body .btn-outline {
  border: 1px solid var(--line);
  color: var(--text);
  background: transparent;
}

.admin-body .stats-row {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.admin-body .stat-pill {
  background: var(--panel2);
  border: 1px solid var(--line);
  border-radius: 12px;
  padding: 11px 15px;
  color: var(--muted);
}

.admin-body .stat-pill strong {
  color: var(--accent);
  font-size: 1.15rem;
  margin-right: 5px;
}

.admin-body .enquiry-topline, .admin-body .enquiry-bottomline { display:flex; align-items:flex-start; justify-content:space-between; gap:14px; flex-wrap:wrap; }
.admin-body .enquiry-meta { font-size:.82rem; overflow-wrap:anywhere; }
.admin-body .enquiry-message { white-space:pre-wrap; overflow-wrap:anywhere; color:var(--text) !important; line-height:1.65; margin:16px 0; }
.admin-body .enquiry-status { border-radius:999px; padding:5px 10px; font-size:.75rem; font-weight:750; }
.admin-body .enquiry-status.is-unread { background:rgba(239,68,68,.14); color:#f87171; }
.admin-body .enquiry-status.is-read { background:rgba(34,197,94,.13); color:#22c55e; }
.admin-body .admin-project-item {
  background: var(--panel2);
  border: 1px solid var(--line);
  border-radius: 14px;
  padding: 17px;
  margin: 14px 0;
}

.admin-body .admin-item-actions,
.admin-body .btn-group {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.admin-body .checkbox-label {
  display: flex;
  align-items: center;
  gap: 8px;
}

.admin-body .alert {
  border-radius: 12px;
  padding: 13px 16px;
  margin: 0 0 20px;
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

.admin-body a { color: var(--accent); }

.admin-body .brand {
  color: var(--text);
  font-weight: 800;
}

.admin-body .theme-toggle {
  border: 1px solid var(--line);
  background: var(--panel2);
  color: var(--text);
  border-radius: 10px;
  padding: 9px 12px;
  cursor: pointer;
  font-weight: 650;
}

.admin-body .login-wrapper {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 24px;
}

.admin-body .login-card {
  width: min(440px, 100%);
  padding: 32px;
}

.admin-body .full-width { width: 100%; }

.admin-body .back-link {
  text-align: center;
  margin-top: 22px;
}

@media(max-width:850px) {
  .admin-body .admin-grid { grid-template-columns: 1fr; }
  .admin-body .admin-header-bar {
    align-items: flex-start;
    flex-direction: column;
  }
}

@media(max-width:560px) {
  .admin-body .container {
    width: min(100% - 24px, 1240px);
  }

  .admin-body .admin-section { padding: 17px; }

  .admin-body .form-row {
    grid-template-columns: 1fr;
    gap: 0;
  }

  .admin-body .nav-inner { gap: 10px; }

  .admin-body .nav-links {
    display: flex;
    gap: 8px;
    align-items: center;
    flex-wrap: wrap;
  }

  .admin-body .nav-links .btn {
    font-size: .78rem;
    padding: 8px;
  }
}

@media(prefers-reduced-motion:reduce) {
  .admin-body * {
    transition: none !important;
    scroll-behavior: auto !important;
  }
}
`;

const themeScript = `
(function(){
  try {
    const saved = localStorage.getItem('portfolio-admin-theme');
    document.documentElement.dataset.theme = saved || 'dark';
  } catch(e) {
    document.documentElement.dataset.theme = 'dark';
  }
})();

function toggleAdminTheme(){
  const next = document.documentElement.dataset.theme === 'dark'
    ? 'light' : 'dark';

  document.documentElement.dataset.theme = next;

  try {
    localStorage.setItem('portfolio-admin-theme', next);
  } catch(e) {}

  const button = document.getElementById('adminThemeToggle');

  if(button) {
    button.textContent = next === 'dark'
      ? '☀ Light mode' : '☾ Dark mode';
  }
}

window.addEventListener('DOMContentLoaded', function(){
  const button = document.getElementById('adminThemeToggle');

  if(button) {
    button.textContent =
      document.documentElement.dataset.theme === 'dark'
        ? '☀ Light mode' : '☾ Dark mode';
  }
});
`;

function renderHead(title) {
  return `
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <style>${adminStyles}</style>
    <script>${themeScript}</script>
    <title>${title}</title>
    <link rel="stylesheet" href="/style.css">
  `;
}

// LOGIN PAGE
router.get('/login', (req, res) => {
  if (req.session && req.session.isAdmin) {
    return res.redirect('/admin');
  }

  const error = req.query.error
    ? '<div class="alert error">Invalid admin password.</div>'
    : '';

  res.send(`<!DOCTYPE html>
<html lang="en">
<head>
  ${renderHead('Admin Login — Portfolio CMS')}
</head>
<body class="admin-body">
  <div class="login-wrapper">
    <div class="glass-card login-card">
      <div style="display:flex;justify-content:flex-end;margin-bottom:16px">
        <button type="button" id="adminThemeToggle"
          class="theme-toggle" onclick="toggleAdminTheme()">
          ☀ Light mode
        </button>
      </div>

      <h2>Portfolio Admin CMS</h2>
      <p class="muted">Enter your admin password to edit your portfolio.</p>

      ${error}

      <form method="POST" action="/admin/login">
        <div class="form-group">
          <label for="password">Password</label>
          <input type="password" id="password" name="password"
            required autofocus placeholder="Enter admin password">
        </div>

        <button type="submit" class="btn btn-primary full-width">
          Sign In
        </button>
      </form>

      <div class="back-link">
        <a href="/">&larr; Back to Live Portfolio</a>
      </div>
    </div>
  </div>
<script>
function filterEnquiries(query) {
  const q = String(query || '').toLowerCase().trim();
  document.querySelectorAll('.enquiry-card').forEach(card => {
    card.hidden = q && !card.dataset.search.includes(q);
  });
}
</script>
</body>
</html>`);
});

// HANDLE LOGIN
router.post('/login', (req, res) => {
  const expected = process.env.ADMIN_PASSWORD || 'changeme123';

  if (req.body.password === expected) {
    req.session.isAdmin = true;
    return res.redirect('/admin');
  }

  return res.redirect('/admin/login?error=1');
});

// LOGOUT
router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/admin/login');
  });
});

// MAIN ADMIN DASHBOARD
router.get('/', requireAuth, (req, res) => {
  const data = content.getPortfolioData();
  const { profile, skills, projects } = data;
  const enquiries = typeof store.getEnquiries === 'function' ? store.getEnquiries() : [];
  const unreadCount = enquiries.filter(item => !item.read).length;

  const enquiriesHtml = enquiries.length ? enquiries.map(item => `
    <article class="admin-project-item enquiry-card" data-search="${escapeHtml([item.name, item.email, item.phone, item.message].join(' ').toLowerCase())}">
      <div class="enquiry-topline">
        <div><strong>${escapeHtml(item.name || 'Unnamed visitor')}</strong><div class="muted enquiry-meta">${escapeHtml(item.email || '')} ${item.phone ? ' · ' + escapeHtml(item.phone) : ''}</div></div>
        <span class="enquiry-status ${item.read ? 'is-read' : 'is-unread'}">${item.read ? 'Read' : 'Unread'}</span>
      </div>
      <p class="enquiry-message">${escapeHtml(item.message || '')}</p>
      <div class="enquiry-bottomline"><span class="muted enquiry-meta">${escapeHtml(item.createdAt ? new Date(item.createdAt).toLocaleString() : 'Date unavailable')}</span><span class="muted enquiry-meta">Email: ${escapeHtml(item.emailStatus || 'Not recorded')}</span></div>
      <div class="btn-group" style="margin-top:14px">
        <a class="btn btn-outline btn-sm" href="mailto:${escapeHtml(item.email || '')}?subject=${encodeURIComponent('Re: Your portfolio enquiry')}">Reply by email</a>
        <form method="POST" action="/admin/enquiries/${encodeURIComponent(item.id)}/read" style="display:inline"><button class="btn btn-outline btn-sm" type="submit">${item.read ? 'Mark unread' : 'Mark read'}</button></form>
        <form method="POST" action="/admin/enquiries/${encodeURIComponent(item.id)}/delete" style="display:inline" onsubmit="return confirm('Delete this enquiry permanently?')"><button class="btn btn-danger btn-sm" type="submit">Delete</button></form>
      </div>
    </article>
  `).join('') : '<p class="muted">No visitor enquiries yet. New contact form submissions will appear here.</p>';


  const savedBanner = req.query.saved
    ? '<div class="alert success">Changes saved and published to your live portfolio!</div>'
    : '';

  const projectsListHtml = projects.map(p => `
    <div class="admin-project-item">
      <form method="POST"
        action="/admin/projects/update/${escapeHtml(p.id)}">

        <div class="form-row">
          <div class="form-group">
            <label>Project Title</label>
            <input type="text" name="title"
              value="${escapeHtml(p.title)}" required>
          </div>

          <div class="form-group">
            <label>Tags (comma-separated)</label>
            <input type="text" name="tags"
              value="${escapeHtml((p.tags || []).join(', '))}">
          </div>
        </div>

        <div class="form-group">
          <label>Description</label>
          <textarea name="description" rows="3" required>${escapeHtml(p.description)}</textarea>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label>Live Demo URL</label>
            <input type="url" name="liveUrl"
              value="${escapeHtml(p.liveUrl || '')}"
              placeholder="https://...">
          </div>

          <div class="form-group">
            <label>Repository URL</label>
            <input type="url" name="repoUrl"
              value="${escapeHtml(p.repoUrl || '')}"
              placeholder="https://github.com/...">
          </div>
        </div>

        <div class="admin-item-actions">
          <label class="checkbox-label">
            <input type="checkbox" name="featured" value="true"
              ${p.featured ? 'checked' : ''}>
            Featured Project
          </label>

          <div class="btn-group">
            <button type="submit" class="btn btn-primary btn-sm">
              Update Project
            </button>

            <button type="submit"
              formaction="/admin/projects/delete/${escapeHtml(p.id)}"
              class="btn btn-danger btn-sm"
              onclick="return confirm('Delete this project?')">
              Delete
            </button>
          </div>
        </div>
      </form>
    </div>
  `).join('');

  res.send(`<!DOCTYPE html>
<html lang="en">
<head>
  ${renderHead(`Admin Dashboard — ${escapeHtml(profile.name)}`)}
</head>

<body class="admin-body">

  <header class="navbar">
    <div class="container nav-inner"
      style="display:flex;align-items:center;justify-content:space-between;padding:14px 0;gap:16px;flex-wrap:wrap">

      <span class="brand">Admin CMS<span style="color:var(--accent)">.</span></span>

      <div class="nav-links">
        <button type="button" id="adminThemeToggle"
          class="theme-toggle" onclick="toggleAdminTheme()">
          ☀ Light mode
        </button>

        <a href="/" target="_blank" class="btn btn-outline btn-sm">
          View Live Site ↗
        </a>

        <form method="POST" action="/admin/logout" style="display:inline">
          <button type="submit" class="btn btn-danger btn-sm">
            Logout
          </button>
        </form>
      </div>
    </div>
  </header>

  <main class="container admin-container">

    <div class="admin-header-bar">
      <div>
        <h1>Portfolio Management Dashboard</h1>
        <p class="muted">
          Manage your profile, skills and projects.
          Updates appear on your live website.
        </p>
      </div>

      <div class="stats-row">
        <div class="stat-pill">
          <strong>${projects.length}</strong> Projects
        </div>

        <div class="stat-pill">
          <strong>${skills.length}</strong> Skills
        </div>
        <div class="stat-pill"><strong>${enquiries.length}</strong> Enquiries</div>
        <div class="stat-pill"><strong>${unreadCount}</strong> Unread</div>
      </div>
    </div>

    ${savedBanner}

    <div class="admin-grid">

      <div class="admin-col">

        <section class="glass-card admin-section">
          <h2>Profile &amp; Hero Details</h2>

          <form method="POST" action="/admin/profile">

            <div class="form-row">
              <div class="form-group">
                <label>Full Name</label>
                <input type="text" name="name"
                  value="${escapeHtml(profile.name)}" required>
              </div>

              <div class="form-group">
                <label>Professional Title / Role</label>
                <input type="text" name="role"
                  value="${escapeHtml(profile.role)}" required>
              </div>
            </div>

            <div class="form-group">
              <label>Hero Tagline</label>
              <input type="text" name="tagline"
                value="${escapeHtml(profile.tagline)}" required>
            </div>

            <div class="form-group">
              <label>About Bio</label>
              <textarea name="bio" rows="4" required>${escapeHtml(profile.bio)}</textarea>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label>Location</label>
                <input type="text" name="location"
                  value="${escapeHtml(profile.location || '')}">
              </div>

              <div class="form-group">
                <label>Contact Email</label>
                <input type="email" name="email"
                  value="${escapeHtml(profile.email || '')}">
              </div>
            </div>

            <div class="form-group">
              <label>Availability Badge Text</label>
              <input type="text" name="availability"
                value="${escapeHtml(profile.availability || '')}">
            </div>

            <div class="form-row">
              <div class="form-group">
                <label>GitHub URL</label>
                <input type="url" name="github"
                  value="${escapeHtml(profile.github || '')}">
              </div>

              <div class="form-group">
                <label>LinkedIn URL</label>
                <input type="url" name="linkedin"
                  value="${escapeHtml(profile.linkedin || '')}">
              </div>
            </div>

            <button type="submit" class="btn btn-primary">
              Save Profile Changes
            </button>
          </form>
        </section>

        <section class="glass-card admin-section">
          <h2>Skills &amp; Technologies</h2>

          <form method="POST" action="/admin/skills">
            <div class="form-group">
              <label>Skills List (comma-separated)</label>

              <textarea name="skills" rows="4"
                placeholder="JavaScript, Node.js, Python, React">${escapeHtml(skills.join(', '))}</textarea>
            </div>

            <button type="submit" class="btn btn-primary">
              Save Skills
            </button>
          </form>
        </section>

        <section class="glass-card admin-section">
          <h2>Danger Zone</h2>
          <p class="muted">
            Restore default starter content if needed.
          </p>

          <form method="POST" action="/admin/reset"
            onsubmit="return confirm('Reset all portfolio content back to defaults?')">

            <button type="submit" class="btn btn-danger btn-sm">
              Reset to Default Content
            </button>
          </form>
        </section>

      </div>

      <div class="admin-col">

        <section class="glass-card admin-section" id="enquiries">
          <div class="admin-header-bar" style="margin-bottom:16px">
            <div><h2 style="margin-bottom:5px">Visitor Contact Enquiries</h2>
            <p class="muted" style="margin:0">Messages submitted through your public contact form.</p></div>
            <span class="stat-pill"><strong>${enquiries.length}</strong> Total</span>
          </div>
          <div class="form-group">
            <label for="enquirySearch">Search visitors and messages</label>
            <input id="enquirySearch" type="search" placeholder="Search by name, email, phone or message..." oninput="filterEnquiries(this.value)">
          </div>
          <div id="enquiryList">${enquiriesHtml}</div>
        </section>

        <section class="glass-card admin-section">
          <h2>+ Add New Project</h2>

          <form method="POST" action="/admin/projects/add">

            <div class="form-row">
              <div class="form-group">
                <label>Project Title</label>
                <input type="text" name="title"
                  required placeholder="e.g. AI Resume Analyzer">
              </div>

              <div class="form-group">
                <label>Tags (comma-separated)</label>
                <input type="text" name="tags"
                  placeholder="Node.js, React, Python">
              </div>
            </div>

            <div class="form-group">
              <label>Description</label>
              <textarea name="description" rows="3"
                required placeholder="Brief summary of what the project does..."></textarea>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label>Live Demo URL</label>
                <input type="url" name="liveUrl"
                  placeholder="https://...">
              </div>

              <div class="form-group">
                <label>Repository URL</label>
                <input type="url" name="repoUrl"
                  placeholder="https://github.com/...">
              </div>
            </div>

            <div class="admin-item-actions">
              <label class="checkbox-label">
                <input type="checkbox" name="featured" value="true">
                Mark as Featured
              </label>

              <button type="submit" class="btn btn-primary">
                Add Project
              </button>
            </div>
          </form>
        </section>

        <section class="glass-card admin-section">
          <h2>Manage Existing Projects (${projects.length})</h2>

          ${projectsListHtml || '<p class="muted">No projects added yet.</p>'}
        </section>

      </div>
    </div>
  </main>

<script>
function filterEnquiries(query) {
  const q = String(query || '').toLowerCase().trim();
  document.querySelectorAll('.enquiry-card').forEach(card => {
    card.hidden = q && !card.dataset.search.includes(q);
  });
}
</script>
</body>
</html>`);
});

// UPDATE PROFILE
router.post('/profile', requireAuth, (req, res) => {
  content.updateProfile(req.body);
  res.redirect('/admin?saved=1');
});

// UPDATE SKILLS
router.post('/skills', requireAuth, (req, res) => {
  const raw = req.body.skills || '';
  const list = raw.split(',').map(s => s.trim()).filter(Boolean);

  content.updateSkills(list);
  res.redirect('/admin?saved=1');
});

// ADD PROJECT
router.post('/projects/add', requireAuth, (req, res) => {
  content.addProject(req.body);
  res.redirect('/admin?saved=1');
});

// UPDATE PROJECT
router.post('/projects/update/:id', requireAuth, (req, res) => {
  content.updateProject(req.params.id, req.body);
  res.redirect('/admin?saved=1');
});

// DELETE PROJECT
router.post('/projects/delete/:id', requireAuth, (req, res) => {
  content.deleteProject(req.params.id);
  res.redirect('/admin?saved=1');
});


// VISITOR ENQUIRY MANAGEMENT
router.post('/enquiries/:id/read', requireAuth, (req, res) => {
  if (typeof store.updateEnquiry === 'function') {
    const current = (store.getEnquiries() || []).find(item => String(item.id) === String(req.params.id));
    if (current) store.updateEnquiry(req.params.id, { read: !current.read });
  }
  res.redirect('/admin#enquiries');
});

router.post('/enquiries/:id/delete', requireAuth, (req, res) => {
  if (typeof store.deleteEnquiry === 'function') store.deleteEnquiry(req.params.id);
  res.redirect('/admin#enquiries');
});

// RESET CONTENT
router.post('/reset', requireAuth, (req, res) => {
  store.resetContent();
  res.redirect('/admin?saved=1');
});

module.exports = router;
