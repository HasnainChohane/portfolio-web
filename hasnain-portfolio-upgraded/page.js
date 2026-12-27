const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
const safeUrl = (value) => /^https?:\/\//i.test(String(value || "")) ? String(value) : "";
const external = (url, label, cls = "text-link") => safeUrl(url)
  ? `<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>` : "";
const tags = (items = []) => `<div class="tags">${items.map((tag) => `<span>${esc(tag)}</span>`).join("")}</div>`;
module.exports = (c, status) => {
  const projects = Array.isArray(c.projects) ? c.projects : [];
  const skills = Array.isArray(c.skills) ? c.skills : [];
  const links = Array.isArray(c.links) ? c.links : [];
  const github = links.find((link) => /github/i.test(link.label || ""));
  const linkedin = links.find((link) => /linkedin/i.test(link.label || ""));
  const leetcode = links.find((link) => /leetcode/i.test(link.label || ""));
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#090d18"><meta name="description" content="${esc(c.intro)}">
<meta property="og:title" content="${esc(c.name)} — ${esc(c.role)}"><meta property="og:description" content="${esc(c.intro)}">
<title>${esc(c.name)} | ${esc(c.role)}</title><link rel="stylesheet" href="/style.css">
</head>
<body>
<header class="site-header"><div class="nav-inner">
<a class="brand" href="#home"><span class="brand-mark">H</span><span>${esc(c.shortName || c.name)}</span></a>
<button class="menu-toggle" id="menu-toggle" aria-label="Toggle navigation" aria-expanded="false">☰</button>
<nav id="site-nav"><a href="#about">About</a><a href="#skills">Skills</a><a href="#projects">Projects</a><a href="#experience">Journey</a><a href="#contact" class="nav-cta">Let's talk <span>↗</span></a></nav>
</div></header>
<main id="home">
<section class="hero section-shell"><div class="hero-copy">
<div class="availability"><span class="pulse"></span>${esc(c.availability || "Available for opportunities")}</div>
<p class="eyebrow">HELLO, I'M</p><h1>${esc(c.name)}<span class="accent-dot">.</span></h1>
<h2>${esc(c.role)}</h2><p class="hero-intro">${esc(c.intro)}</p>
<div class="hero-actions"><a class="button button-primary" href="#projects">Explore my work <span>↗</span></a><a class="button button-ghost" href="#contact">Contact me</a></div>
<div class="hero-social">${links.map((link) => external(link.url, link.label)).join("")}</div>
<div class="profile-links" aria-label="Professional profiles">
${github ? `<a class="profile-link github-link" href="${esc(safeUrl(github.url))}" target="_blank" rel="noopener noreferrer"><span class="profile-symbol">GH</span><span><strong>GitHub</strong><small>Explore my code & repositories</small></span><span class="profile-arrow">↗</span></a>` : ""}
${linkedin ? `<a class="profile-link linkedin-link" href="${esc(safeUrl(linkedin.url))}" target="_blank" rel="noopener noreferrer"><span class="profile-symbol">in</span><span><strong>LinkedIn</strong><small>Connect professionally</small></span><span class="profile-arrow">↗</span></a>` : ""}
${leetcode ? `<a class="profile-link leetcode-link" href="${esc(safeUrl(leetcode.url))}" target="_blank" rel="noopener noreferrer"><span class="profile-symbol">LC</span><span><strong>LeetCode</strong><small>Problem-solving profile</small></span><span class="profile-arrow">↗</span></a>` : ""}
</div>
</div><div class="hero-visual" aria-label="Decorative abstract technology illustration"><div class="orbit orbit-one"></div><div class="orbit orbit-two"></div><div class="visual-core"><span>H.</span><small>BUILD · LEARN · SHIP</small></div><div class="float-card card-python">PYTHON</div><div class="float-card card-ai">AI / ML</div><div class="float-card card-code">{"{ }"}</div><div class="visual-caption">Curiosity into working software.</div></div>
</section>
${c.stats?.length ? `<section class="stats section-shell">${c.stats.map((s) => `<article><strong>${esc(s.value)}</strong><span>${esc(s.label)}</span></article>`).join("")}</section>` : ""}
<section id="about" class="content-section section-shell"><div class="section-heading"><p class="eyebrow">A LITTLE ABOUT ME</p><h2>Building with purpose<span class="accent-dot">.</span></h2></div><div class="about-layout"><div class="about-main panel"><p>${esc(c.about)}</p><div class="about-location"><span class="location-dot"></span>${esc(c.location || "")}</div></div><div class="about-side panel"><span class="side-label">WHAT I ENJOY</span><h3>Turning complex ideas into practical products.</h3><p>From backend logic to user-facing experiences, I like understanding how the pieces fit together.</p></div></div></section>
<section id="skills" class="content-section section-shell"><div class="section-heading"><p class="eyebrow">MY TOOLKIT</p><h2>Skills & technologies<span class="accent-dot">.</span></h2><p class="section-description">Tools and technologies I use while learning and building.</p></div><div class="skills-grid">${skills.map((group) => `<article class="skill-card panel"><h3>${esc(group.group)}</h3>${tags(group.items || [])}</article>`).join("")}</div></section>
<section id="projects" class="content-section section-shell"><div class="section-heading"><p class="eyebrow">SELECTED WORK</p><h2>Projects I've built<span class="accent-dot">.</span></h2><p class="section-description">A selection of software, database and AI projects.</p></div><div class="projects-grid">${projects.map((project, index) => `<article class="project-card panel">${project.image ? `<img class="project-image" src="${esc(project.image)}" alt="${esc(project.title)}" loading="lazy">` : ""}<div class="project-top"><span class="project-number">${String(index + 1).padStart(2, "0")}</span><span class="project-type">${esc((project.tags || [])[0] || "PROJECT")}</span></div><h3>${esc(project.title)}</h3><p>${esc(project.text)}</p>${tags(project.tags || [])}<div class="project-footer">${external(project.url, "View project <span>↗</span>", "project-link") || `<span class="project-private">Project details</span>`}</div></article>`).join("")}</div></section>
<section id="experience" class="content-section section-shell"><div class="section-heading"><p class="eyebrow">THE JOURNEY</p><h2>Education & experience<span class="accent-dot">.</span></h2></div><div class="journey-grid"><div><h3 class="column-title">Education</h3>${(c.education || []).map((item) => `<article class="journey-item panel"><span class="journey-line"></span><h4>${esc(item.title)}</h4><p>${esc(item.place)}</p><small>${esc(item.years)}</small></article>`).join("")}</div><div><h3 class="column-title">Experience</h3>${(c.experience || []).map((item) => `<article class="journey-item panel"><span class="journey-line"></span><h4>${esc(item.title)}</h4><p>${esc(item.place)}</p><small>${esc(item.years)}</small></article>`).join("")}<h3 class="column-title cert-title">Certifications & recognition</h3><article class="journey-item panel">${(c.certifications || []).map((item) => `<p class="cert-line">${esc(item)}</p>`).join("")}${(c.certificates || []).map((cert) => `<div class="certificate-entry"><div><strong>${esc(cert.title)}</strong><small>${esc([cert.issuer, cert.date].filter(Boolean).join(" · "))}</small></div>${cert.file ? `<a href="${esc(cert.file)}" target="_blank" rel="noopener noreferrer">View certificate ↗</a>` : ""}</div>`).join("")}</article></div></div></section>
<section id="contact" class="contact-section"><div class="section-shell contact-layout"><div><p class="eyebrow">HAVE SOMETHING IN MIND?</p><h2>Let's build something<br><span class="accent-text">meaningful.</span></h2><p class="contact-copy">Have an opportunity, project idea or just want to connect? Send me a message.</p>${c.email ? `<a class="email-link" href="mailto:${esc(c.email)}">${esc(c.email)} ↗</a>` : `<p class="email-link">Use the form to send me a message.</p>`}</div><div class="contact-panel panel">
${status === "sent" ? `<p class="form-alert success" role="status">Thanks — your message has been received. I will get back to you soon.</p>` : ""}
${status === "invalid" ? `<p class="form-alert error" role="alert">Please check your name, email and message.</p>` : ""}
<form method="post" action="/contact" class="contact-form">
<label>Your name<input name="name" required maxlength="80" autocomplete="name" placeholder="Your name"></label>
<label>Email address<input name="email" type="email" required maxlength="150" autocomplete="email" placeholder="you@example.com"></label>
<label>Message<textarea name="message" rows="4" required maxlength="2500" placeholder="Tell me a little about it..."></textarea></label>
<div class="hp-field" aria-hidden="true"><label>Leave this field empty<input name="website" tabindex="-1" autocomplete="off"></label></div>
<button class="button button-primary" type="submit">Send message <span>↗</span></button>
</form></div></div></section>
</main>
<footer class="site-footer"><div class="section-shell footer-inner"><a class="brand" href="#home"><span class="brand-mark">H</span><span>${esc(c.shortName || c.name)}</span></a><div class="footer-social">${external(github?.url, "GitHub")}${external(linkedin?.url, "LinkedIn")}${external(leetcode?.url, "LeetCode")}</div><span>© ${new Date().getFullYear()} ${esc(c.name)}</span></div></footer>
<button class="chat-launcher" id="chat-launcher" aria-label="Open AI portfolio assistant" aria-expanded="false"><span class="chat-launch-icon">✳</span><span>Ask my AI</span></button>
<aside class="chat-widget" id="chat-widget" aria-label="AI portfolio assistant" hidden><div class="chat-head"><div><strong>Portfolio assistant</strong><small>Ask about my work and background</small></div><button id="chat-close" aria-label="Close assistant">×</button></div><div id="chat-log" class="chat-log" aria-live="polite"></div><form id="chat-form" class="chat-form"><input id="chat-input" aria-label="Your question" maxlength="500" placeholder="Ask me something..." autocomplete="off" required><button type="submit" aria-label="Send message">↑</button></form><p class="chat-disclaimer">AI responses are based on public portfolio information.</p></aside>
<script src="/chat.js" defer></script></body></html>`;
};
module.exports.esc = esc;