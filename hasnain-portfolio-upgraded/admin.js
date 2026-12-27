const express = require("express");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const store = require("./store");
const security = require("./security");
const { esc } = require("./page");
const router = express.Router();
const uploadsDir = path.join(store.directory, "uploads");
fs.mkdirSync(uploadsDir, { recursive: true });
const IMAGE_TYPES = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp", "image/gif": ".gif" };
const CERT_TYPES = { ...IMAGE_TYPES, "application/pdf": ".pdf" };
function multipart(req, res, next) {
  express.raw({ type: "multipart/form-data", limit: "12mb" })(req, res, (error) => {
    if (error) return res.status(error.status || 400).send("Upload is too large or invalid. Maximum size is 10 MB.");
    try {
      const boundary = `--${req.headers["content-type"].split("boundary=")[1]}`;
      const chunks = req.body.toString("binary").split(boundary).slice(1, -1);
      req.uploadFields = {}; req.uploadFiles = {};
      for (const chunk of chunks) {
        const part = chunk.replace(/^\r\n/, "").replace(/\r\n$/, "");
        const cut = part.indexOf("\r\n\r\n"); if (cut < 0) continue;
        const headers = part.slice(0, cut), data = part.slice(cut + 4).replace(/\r\n$/, "");
        const name = (headers.match(/name="([^"]+)"/) || [])[1]; if (!name) continue;
        const filename = (headers.match(/filename="([^"]*)"/) || [])[1];
        if (filename) req.uploadFiles[name] = { filename: path.basename(filename), type: ((headers.match(/content-type:\s*([^\r\n]+)/i) || [])[1] || "application/octet-stream").toLowerCase(), buffer: Buffer.from(data, "binary") };
        else req.uploadFields[name] = Buffer.from(data, "binary").toString("utf8");
      }
      req.body = req.uploadFields;
      next();
    } catch { res.status(400).send("Could not read the uploaded files."); }
  });
}
function saveUpload(file, allowed) {
  if (!file || !file.buffer.length) return "";
  const ext = allowed[file.type];
  if (!ext) throw new Error("Unsupported file type.");
  if (file.buffer.length > 10 * 1024 * 1024) throw new Error("Each file must be 10 MB or smaller.");
  const name = `${crypto.randomUUID()}${ext}`;
  fs.writeFileSync(path.join(uploadsDir, name), file.buffer, { flag: "wx", mode: 0o644 });
  return `/uploads/${name}`;
}
const layout = (title, body) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>${esc(title)}</title><link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/admin.css"></head><body class="admin-body">${body}</body></html>`;
const field = (label, name, value, type = "text") => `<label>${esc(label)}<input type="${type}" name="${name}" value="${esc(value || "")}" ${type === "email" ? "" : 'maxlength="500"'}></label>`;
const area = (label, name, value, rows = 4) => `<label>${esc(label)}<textarea name="${name}" rows="${rows}">${esc(value || "")}</textarea></label>`;
const lines = (value) => String(value || "").split("\n").map((line) => line.trim()).filter(Boolean);
const split = (line, count) => { const parts = line.split("|").map((item) => item.trim()); return Array.from({ length: count }, (_, i) => parts[i] || ""); };
const csv = (value) => String(value || "").split(",").map((item) => item.trim()).filter(Boolean);
const safeUrl = (value) => /^https?:\/\//i.test(value) ? value : "";
function dashboard(csrf, saved) {
  const c = store.getContent(), messages = store.getMessages();
  const token = `<input type="hidden" name="csrf" value="${esc(csrf)}">`;
  const projectCards = (c.projects || []).map((p, i) => `<article class="upload-item"><div>${p.image ? `<img src="${esc(p.image)}" alt="${esc(p.title)}">` : ""}<div><strong>${esc(p.title)}</strong><small>${esc(p.text)}</small></div></div><form method="post" action="/admin/projects/delete">${token}<input type="hidden" name="index" value="${i}"><button class="danger-button" type="submit">Delete</button></form></article>`).join("");
  const certificateCards = (c.certificates || []).map((cert, i) => `<article class="upload-item"><div>${cert.file && /\.(png|jpe?g|webp|gif)$/i.test(cert.file) ? `<img src="${esc(cert.file)}" alt="${esc(cert.title)}">` : `<span class="file-chip">PDF</span>`}<div><strong>${esc(cert.title)}</strong><small>${esc(cert.issuer || "")}</small>${cert.file ? `<a href="${esc(cert.file)}" target="_blank" rel="noopener">View certificate ↗</a>` : ""}</div></div><form method="post" action="/admin/certificates/delete">${token}<input type="hidden" name="index" value="${i}"><button class="danger-button" type="submit">Delete</button></form></article>`).join("");
  const contentForm = `<form method="post" action="/admin/content" class="admin-form">${token}
  <div class="admin-form-grid">
  ${field("Full name", "name", c.name)}${field("Short name", "shortName", c.shortName)}${field("Professional headline", "role", c.role)}${field("Location", "location", c.location)}${field("Public email", "email", c.email, "email")}
  ${field("Availability status", "availability", c.availability)}
  ${area("Hero introduction", "intro", c.intro, 3)}${area("About", "about", c.about, 5)}
  ${area("Social links — one per line: Label | https://url", "links", (c.links || []).map((x) => `${x.label} | ${x.url}`).join("\n"), 4)}
  ${area("Stats — one per line: Value | Label", "stats", (c.stats || []).map((x) => `${x.value} | ${x.label}`).join("\n"), 3)}
  ${area("Skills — one per line: Group | skill, skill", "skills", (c.skills || []).map((x) => `${x.group} | ${(x.items || []).join(", ")}`).join("\n"), 5)}
  ${area("Projects — one per line: Title | Description | tag, tag | URL", "projects", (c.projects || []).map((x) => `${x.title} | ${x.text} | ${(x.tags || []).join(", ")} | ${x.url || ""}`).join("\n"), 9)}
  ${area("Education — one per line: Course | Institution | Details", "education", (c.education || []).map((x) => `${x.title} | ${x.place} | ${x.years}`).join("\n"), 4)}
  ${area("Experience — one per line: Role | Organisation | Duration", "experience", (c.experience || []).map((x) => `${x.title} | ${x.place} | ${x.years}`).join("\n"), 4)}
  ${area("Certifications — one per line", "certifications", (c.certifications || []).join("\n"), 4)}
  </div><button class="button button-primary" type="submit">Save portfolio changes</button></form>`;
  const messageCards = messages.map((m) => `<article class="message-card"><div><h3>${esc(m.name)}</h3><a href="mailto:${esc(m.email)}">${esc(m.email)}</a><small>${esc(new Date(m.date).toLocaleString("en-GB", { timeZone: "Asia/Karachi" }))} · Email: ${esc(m.mail || "not sent")}</small></div><p>${esc(m.message)}</p><form method="post" action="/admin/messages/delete">${token}<input type="hidden" name="id" value="${esc(m.id)}"><button class="danger-button" type="submit">Delete</button></form></article>`).join("");
  return layout("Portfolio CMS", `<header class="admin-header"><a class="brand" href="/admin"><span class="brand-mark">H</span>Portfolio CMS</a><div><a href="/" target="_blank" rel="noopener">View website ↗</a><form method="post" action="/admin/logout">${token}<button type="submit">Log out</button></form></div></header>
  <main class="admin-main"><div class="admin-welcome"><div><p class="eyebrow">CONTENT MANAGEMENT</p><h1>Dashboard</h1><p>Manage your public portfolio and incoming enquiries.</p></div><span class="admin-status">● Local JSON storage</span></div>
  ${saved ? '<p class="admin-success" role="status">Changes saved successfully.</p>' : ""}
  <div class="admin-stats"><article><strong>${messages.length}</strong><span>Saved messages</span></article><article><strong>${(c.projects || []).length}</strong><span>Projects</span></article><article><strong>${process.env.GROQ_API_KEY ? "On" : "Off"}</strong><span>AI assistant</span></article><article><strong>${process.env.RESEND_API_KEY && process.env.MAIL_TO ? "On" : "Off"}</strong><span>Email delivery</span></article></div>
  <section class="admin-section"><div class="admin-section-title"><div><p class="eyebrow">PORTFOLIO WORK</p><h2>Add a project</h2><p>Upload a project thumbnail and add its details. JPG, PNG, WEBP or GIF; maximum 10 MB.</p></div></div><form class="admin-form upload-form" method="post" action="/admin/projects" enctype="multipart/form-data">${token}<div class="admin-form-grid">${field("Project title", "title", "")}${field("Project URL", "url", "", "url")}${area("Description", "description", "", 3)}${field("Tags (comma separated)", "tags", "") }<label>Project image<input type="file" name="image" accept="image/jpeg,image/png,image/webp,image/gif"></label></div><button class="button button-primary" type="submit">Add project</button></form><div class="upload-list">${projectCards || '<p class="admin-empty">No projects added yet.</p>'}</div></section>
  <section class="admin-section"><div class="admin-section-title"><div><p class="eyebrow">CREDENTIALS</p><h2>Upload a certificate</h2><p>Upload a PDF or image of your certificate. Maximum 10 MB.</p></div></div><form class="admin-form upload-form" method="post" action="/admin/certificates" enctype="multipart/form-data">${token}<div class="admin-form-grid">${field("Certificate title", "title", "")}${field("Issuing organisation", "issuer", "")}${field("Issue date (optional)", "date", "")}<label>Certificate file (PDF or image)<input type="file" name="certificate" accept="application/pdf,image/jpeg,image/png,image/webp,image/gif" required></label></div><button class="button button-primary" type="submit">Upload certificate</button></form><div class="upload-list">${certificateCards || '<p class="admin-empty">No certificates uploaded yet.</p>'}</div></section>
  <section class="admin-section"><div class="admin-section-title"><div><p class="eyebrow">INBOX</p><h2>Contact messages</h2></div></div>${messageCards || '<p class="admin-empty">No messages have arrived yet.</p>'}</section>
  <section class="admin-section"><div class="admin-section-title"><div><p class="eyebrow">WEBSITE CONTENT</p><h2>Edit your portfolio</h2><p>Use the line formats shown in each field. Separate values with a vertical bar (|).</p></div></div>${contentForm}</section>
  </main>`);
}
router.use((req, res, next) => {
  if (!security.enabled) return res.status(503).send("Admin is disabled. Configure ADMIN_PASSWORD (at least 12 characters) and SESSION_SECRET, then restart.");
  res.set("Cache-Control", "no-store");
  next();
});
router.get("/login", (req, res) => res.send(layout("Admin login", `<main class="login-wrap panel"><span class="brand-mark">H</span><p class="eyebrow">PRIVATE AREA</p><h1>Welcome back</h1><p>Sign in to manage your portfolio.</p><form method="post" action="/admin/login"><label>Admin password<input type="password" name="password" autocomplete="current-password" required></label><button class="button button-primary" type="submit">Sign in</button></form><a href="/">← Back to website</a></main>`)));
router.post("/login", security.limit(8, 15 * 60 * 1000), (req, res) => {
  if (!security.checkPassword(req.body?.password)) return res.status(401).send(layout("Admin login", `<main class="login-wrap panel"><h1>Incorrect password</h1><p>Please try again.</p><a href="/admin/login">Return to login</a></main>`));
  security.login(res); res.redirect("/admin");
});
router.use((req, res, next) => req.is("multipart/form-data") ? multipart(req, res, next) : next());
router.use(security.requireAdmin);
router.get("/", (req, res) => res.send(dashboard(req.admin.csrf, req.query.saved === "1")));
router.post("/logout", (req, res) => { security.logout(res); res.redirect("/admin/login"); });
router.post("/messages/delete", (req, res) => { store.saveMessages(store.getMessages().filter((m) => m.id !== req.body.id)); res.redirect("/admin"); });
router.post("/projects", (req, res) => {
  try {
    const f = req.uploadFields || {}, content = store.getContent();
    if (!String(f.title || "").trim() || !String(f.description || "").trim()) return res.status(400).send("Project title and description are required.");
    const image = saveUpload(req.uploadFiles?.image, IMAGE_TYPES);
    content.projects = [...(content.projects || []), { title: f.title.trim().slice(0, 100), text: f.description.trim().slice(0, 700), tags: csv(f.tags).slice(0, 12), url: safeUrl(f.url), image }];
    store.saveContent(content); res.redirect("/admin?saved=1");
  } catch (error) { res.status(400).send(esc(error.message)); }
});
router.post("/projects/delete", (req, res) => { const c = store.getContent(); const i = Number(req.body.index); if (Number.isInteger(i) && i >= 0 && i < (c.projects || []).length) { c.projects.splice(i, 1); store.saveContent(c); } res.redirect("/admin?saved=1"); });
router.post("/certificates", (req, res) => {
  try {
    const f = req.uploadFields || {}, content = store.getContent();
    if (!String(f.title || "").trim()) return res.status(400).send("Certificate title is required.");
    const file = saveUpload(req.uploadFiles?.certificate, CERT_TYPES);
    if (!file) return res.status(400).send("Please choose a certificate file.");
    content.certificates = [...(content.certificates || []), { title: f.title.trim().slice(0, 150), issuer: String(f.issuer || "").trim().slice(0, 150), date: String(f.date || "").trim().slice(0, 60), file }];
    store.saveContent(content); res.redirect("/admin?saved=1");
  } catch (error) { res.status(400).send(esc(error.message)); }
});
router.post("/certificates/delete", (req, res) => { const c = store.getContent(); const i = Number(req.body.index); if (Number.isInteger(i) && i >= 0 && i < (c.certificates || []).length) { c.certificates.splice(i, 1); store.saveContent(c); } res.redirect("/admin?saved=1"); });
router.post("/content", (req, res) => {
  const b = req.body || {}, clean = (key, max = 2000) => String(b[key] || "").trim().slice(0, max);
  const content = {
    name: clean("name", 100), shortName: clean("shortName", 50), role: clean("role", 150), location: clean("location", 150),
    availability: clean("availability", 180), email: clean("email", 150), intro: clean("intro", 500), about: clean("about", 2500),
    links: lines(b.links).map((line) => { const [label, url] = split(line, 2); return { label: label.slice(0, 40), url: safeUrl(url) }; }).filter((x) => x.label && x.url),
    stats: lines(b.stats).map((line) => { const [value, label] = split(line, 2); return { value: value.slice(0, 40), label: label.slice(0, 60) }; }).filter((x) => x.value && x.label),
    skills: lines(b.skills).map((line) => { const [group, items] = split(line, 2); return { group: group.slice(0, 80), items: csv(items).slice(0, 30) }; }).filter((x) => x.group),
    projects: lines(b.projects).map((line) => { const [title, text, tags, url] = split(line, 4); const old = (store.getContent().projects || []).find((p) => p.title === title); return { title: title.slice(0, 100), text: text.slice(0, 700), tags: csv(tags).slice(0, 12), url: safeUrl(url), image: old?.image || "" }; }).filter((x) => x.title && x.text),
    certificates: store.getContent().certificates || [],
    education: lines(b.education).map((line) => { const [title, place, years] = split(line, 3); return { title: title.slice(0, 100), place: place.slice(0, 120), years: years.slice(0, 100) }; }).filter((x) => x.title),
    experience: lines(b.experience).map((line) => { const [title, place, years] = split(line, 3); return { title: title.slice(0, 100), place: place.slice(0, 120), years: years.slice(0, 100) }; }).filter((x) => x.title),
    certifications: lines(b.certifications).map((x) => x.slice(0, 180)).slice(0, 30)
  };
  if (!content.name || !content.role || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(content.email)) return res.status(400).send("Please provide a name, headline and valid public email address.");
  store.saveContent(content); res.redirect("/admin?saved=1");
});
module.exports = router;