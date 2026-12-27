const { escapeHtml, sanitizeUrl } = require('./security');

function renderPortfolioPage(data) {
  const { profile, skills, projects } = data;
  const experience = data.experience || [];
  const education = data.education || [];
  const certificates = data.certificates || [];

  const skillsHtml = skills
    .map(skill => `<span class="skill-pill">${escapeHtml(skill)}</span>`)
    .join('');

  const projectsHtml = projects
    .map(proj => {
      const tagsHtml = (proj.tags || []).slice(0, 5).map(tag => `<span class="tag">${escapeHtml(tag)}</span>`).join('');
      const featuredBadge = proj.featured ? `<span class="badge-featured">Featured project</span>` : '';
      const cover = proj.image
        ? `<img class="project-image" src="${sanitizeUrl(proj.image)}" alt="${escapeHtml(proj.title)} project screenshot" loading="lazy"><div class="project-image-shade"></div><span class="project-cover-caption">${escapeHtml((proj.tags || []).slice(0, 2).join(' · ') || 'PROJECT SHOWCASE')}</span>`
        : `<div class="project-image project-image-placeholder"><span class="project-placeholder-orbit orbit-one"></span><span class="project-placeholder-orbit orbit-two"></span><span class="project-placeholder-mark">${escapeHtml((proj.title || 'P').slice(0, 2).toUpperCase())}</span><strong class="project-placeholder-title">${escapeHtml(proj.title)}</strong><span class="project-placeholder-caption">PROJECT SHOWCASE</span></div>`;
      return `
      <article class="project-card">
        <div class="project-cover">${cover}${featuredBadge ? `<div class="project-cover-badge">${featuredBadge}</div>` : ''}<span class="project-cover-index">${String(projects.indexOf(proj)+1).padStart(2,'0')}</span></div>
        <div class="project-card-content">
          <div class="project-header"><h3>${escapeHtml(proj.title)}</h3></div>
          <p class="project-desc">${escapeHtml(proj.description)}</p>
          <div class="project-tags">${tagsHtml}</div>
          <div class="project-links">
            ${proj.liveUrl ? `<a href="${sanitizeUrl(proj.liveUrl)}" target="_blank" rel="noopener" class="btn-link">Live Demo <span aria-hidden="true">↗</span></a>` : ''}
            ${proj.repoUrl ? `<a href="${sanitizeUrl(proj.repoUrl)}" target="_blank" rel="noopener" class="btn-link secondary">Source Code <span aria-hidden="true">↗</span></a>` : ''}
          </div>
        </div>
      </article>`;
    })
    .join('');

  const experienceHtml = experience.map(item => `<article class="timeline-item"><h3>${escapeHtml(item.role)}</h3><p class="muted">${escapeHtml(item.company)} · ${escapeHtml(item.period)}</p><p>${escapeHtml(item.description)}</p></article>`).join('');
  const educationHtml = education.map(item => `<article class="timeline-item"><h3>${escapeHtml(item.degree)}</h3><p class="muted">${escapeHtml(item.institution)} · ${escapeHtml(item.period)}</p><p>${escapeHtml(item.details)}</p></article>`).join('');
  const certificatesHtml = certificates.map(item => `<article class="certificate-card">${item.image ? `<img src="${sanitizeUrl(item.image)}" alt="${escapeHtml(item.title)} certificate" loading="lazy">` : ''}<h3>${escapeHtml(item.title)}</h3><p class="muted">${escapeHtml(item.issuer)} · ${escapeHtml(item.date)}</p>${item.credentialUrl ? `<a class="btn-link" href="${sanitizeUrl(item.credentialUrl)}" target="_blank" rel="noopener">View credential ↗</a>` : ''}</article>`).join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(profile.name)} — ${escapeHtml(profile.role)}</title>
  <link rel="stylesheet" href="/style.css" />
</head>
<body>
  <header class="navbar">
    <div class="container nav-inner">
      <a href="#" class="brand">${escapeHtml(profile.name)}<span class="dot">.</span></a>
      <nav class="nav-links">
        <a href="#about">About</a>
        <a href="#skills">Skills</a>
        <a href="#projects">Projects</a>
        <a href="#contact">Contact</a>
        <a href="/social">Social</a>
        <button type="button" class="theme-toggle" data-theme-toggle aria-label="Toggle colour theme">☼ / ☾</button>
        <a href="/admin" class="admin-pill">Admin CMS</a>
      </nav>
    </div>
  </header>

  <main>
    <section class="hero">
      <div class="container hero-content">
        <div class="status-badge">
          <span class="pulse"></span> ${escapeHtml(profile.availability)}
        </div>
        ${profile.photo ? `<img class="profile-photo" src="${sanitizeUrl(profile.photo)}" alt="${escapeHtml(profile.name)}">` : ''}
        <h1>Hi, I'm <span class="gradient-text">${escapeHtml(profile.name)}</span></h1>
        <h2 class="hero-role">${escapeHtml(profile.role)}</h2>
        <p class="hero-tagline">${escapeHtml(profile.tagline)}</p>
        <div class="hero-actions">
          <a href="#projects" class="btn btn-primary">View My Work</a>
          <a href="#contact" class="btn btn-outline">Get In Touch</a>
        </div>
      </div>
    </section>

    <section id="about" class="section">
      <div class="container">
        <h2 class="section-title">About Me</h2>
        <div class="glass-card about-card">
          <p>${escapeHtml(profile.bio)}</p>
          <div class="about-meta">
            <span><strong>Location:</strong> ${escapeHtml(profile.location)}</span>
            <span><strong>Email:</strong> ${escapeHtml(profile.email)}</span>
            ${profile.phone ? `<span><strong>Phone:</strong> ${escapeHtml(profile.phone)}</span>` : ''}
            ${profile.github ? `<a href="${sanitizeUrl(profile.github)}" target="_blank" rel="noopener">GitHub</a>` : ''}
            ${profile.linkedin ? `<a href="${sanitizeUrl(profile.linkedin)}" target="_blank" rel="noopener">LinkedIn</a>` : ''}
            ${profile.youtube ? `<a href="${sanitizeUrl(profile.youtube)}" target="_blank" rel="noopener">YouTube</a>` : ''}
          </div>
        </div>
      </div>
    </section>

    <section id="skills" class="section">
      <div class="container">
        <h2 class="section-title">Technical Stack</h2>
        <div class="skills-grid">
          ${skillsHtml}
        </div>
      </div>
    </section>

    ${experience.length ? `<section id="experience" class="section"><div class="container"><h2 class="section-title">Experience</h2><div class="timeline">${experienceHtml}</div></div></section>` : ''}
    ${education.length ? `<section id="education" class="section"><div class="container"><h2 class="section-title">Education</h2><div class="timeline">${educationHtml}</div></div></section>` : ''}
    <section id="projects" class="section">
      <div class="container">
        <h2 class="section-title">Selected Projects</h2>
        <div class="projects-grid">
          ${projectsHtml}
        </div>
      </div>
    </section>

    ${certificates.length ? `<section id="certificates" class="section"><div class="container"><h2 class="section-title">Certificates</h2><div class="certificates-grid">${certificatesHtml}</div></div></section>` : ''}

    <section id="contact" class="section contact-section">
      <div class="container">
        <div class="contact-heading">
          <p class="eyebrow">HAVE A PROJECT IN MIND?</p>
          <h2 class="section-title">Let's build something <span class="gradient-text">meaningful.</span></h2>
          <p class="contact-heading-copy">Have an idea, opportunity, or question? Send me a message. I'll get back to you as soon as I can.</p>
        </div>
        <div class="contact-layout">
          <aside class="contact-aside">
            <div class="contact-aside-mark" aria-hidden="true">✳</div>
            <p class="contact-aside-kicker">LET'S TALK</p>
            <h3>Every great project starts with a conversation.</h3>
            <p class="contact-aside-copy">Share a little about what you're working on and what you need. I'll reply to your email with a confirmation and follow up personally.</p>
            <div class="contact-aside-detail"><span class="contact-detail-icon">@</span><div><small>EMAIL</small><strong>${escapeHtml(profile.email || '')}</strong></div></div>
            ${profile.phone ? `<div class="contact-aside-detail"><span class="contact-detail-icon">↗</span><div><small>PHONE</small><strong>${escapeHtml(profile.phone)}</strong></div></div>` : ''}
            <div class="contact-response-note"><span class="contact-online-dot"></span> Usually responds as soon as possible</div>
          </aside>
          <div class="glass-card contact-card">
            <form id="contactForm" class="contact-form">
              <div class="form-row">
                <div class="form-group">
                  <label for="cName">Your name <span>*</span></label>
                  <input type="text" id="cName" name="name" autocomplete="name" required maxlength="100" placeholder="e.g. Alex Morgan" />
                </div>
                <div class="form-group">
                  <label for="cEmail">Email address <span>*</span></label>
                  <input type="email" id="cEmail" name="email" autocomplete="email" required maxlength="160" placeholder="you@example.com" />
                </div>
              </div>
              <div class="form-group">
                <label for="cPhone">Contact number <span>*</span></label>
                <input type="tel" id="cPhone" name="phone" autocomplete="tel" required maxlength="40" placeholder="+92 3XX XXXXXXX" />
              </div>
              <div class="form-group">
                <label for="cMessage">Your message <span>*</span></label>
                <textarea id="cMessage" name="message" rows="6" required maxlength="5000" placeholder="Tell me about your project, idea, or opportunity..."></textarea>
                <small class="field-hint">A few details will help me understand how I can help.</small>
              </div>
              <div class="contact-submit-row">
                <p class="contact-note"><span class="secure-mark">✓</span> Your details are only used to respond to your enquiry.</p>
                <button type="submit" class="btn btn-primary"><span>Send message</span><span aria-hidden="true">↗</span></button>
              </div>
              <p id="contactStatus" class="form-status" role="status" aria-live="polite"></p>
            </form>
          </div>
        </div>
      </div>
    </section>
  </main>

  <footer class="footer">
    <div class="container">
      <p>&copy; ${new Date().getFullYear()} ${escapeHtml(profile.name)}. Built with Node.js &amp; Express.</p>
    </div>
  </footer>

  <!-- Floating AI Portfolio Assistant -->
  <div class="chat-widget">
    <button id="chatToggle" class="chat-toggle" aria-label="Toggle Assistant">
      Ask AI
    </button>
    <div id="chatBox" class="chat-box hidden">
      <div class="chat-header">
        <span>Portfolio Assistant</span>
        <button id="chatClose" aria-label="Close">&times;</button>
      </div>
      <div id="chatMessages" class="chat-messages">
        <div class="msg bot">Hi! Ask me anything about ${escapeHtml(profile.name)}'s skills, projects, or availability.</div>
      </div>
      <form id="chatForm" class="chat-input-row">
        <input type="text" id="chatInput" placeholder="Ask a question..." autocomplete="off" />
        <button type="submit">Send</button>
      </form>
    </div>
  </div>

  <script>
  (() => {
    const root=document.documentElement;
    const saved=localStorage.getItem('portfolio-theme');
    if(saved==='light'||saved==='dark') root.dataset.theme=saved;
    const syncThemeButton=()=>document.querySelectorAll('[data-theme-toggle]').forEach(b=>{b.textContent=root.dataset.theme==='light'?'☾ Dark':'☀ Light';b.setAttribute('aria-label',root.dataset.theme==='light'?'Switch to dark theme':'Switch to light theme')});
    syncThemeButton();
    document.querySelectorAll('[data-theme-toggle]').forEach(b=>b.addEventListener('click',()=>{const next=root.dataset.theme==='light'?'dark':'light';root.dataset.theme=next;localStorage.setItem('portfolio-theme',next);syncThemeButton()}));
    const form=document.getElementById('contactForm');
    form?.addEventListener('submit',async e=>{e.preventDefault();const status=document.getElementById('contactStatus');const btn=form.querySelector('button[type=submit]');btn.disabled=true;btn.innerHTML='<span>Sending…</span><span aria-hidden="true">…</span>';status.textContent='';try{const response=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(form)))});const result=await response.json();status.textContent=result.message||result.error;status.className='form-status '+(result.ok?'success':'error');if(result.ok)form.reset()}catch{status.textContent='Could not send your message. Please try again.';status.className='form-status error'}finally{btn.disabled=false;btn.innerHTML='<span>Send message</span><span aria-hidden="true">↗</span>'}});
    if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
      const reveal=document.querySelectorAll('.section,.project-card,.certificate-card,.timeline-item,.social-post,.social-link-card');
      reveal.forEach(el=>el.classList.add('reveal-ready'));
      if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target)}}),{threshold:.12});reveal.forEach(el=>observer.observe(el))}else reveal.forEach(el=>el.classList.add('is-visible'));
      if(window.matchMedia('(pointer:fine)').matches){
        const dot=document.createElement('span');dot.className='cursor-dot';dot.setAttribute('aria-hidden','true');
        const ring=document.createElement('span');ring.className='cursor-ring';ring.setAttribute('aria-hidden','true');document.body.append(dot,ring);
        let x=-100,y=-100,rx=-100,ry=-100,raf=0;
        window.addEventListener('pointermove',e=>{x=e.clientX;y=e.clientY;dot.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%)';if(!raf)raf=requestAnimationFrame(function follow(){rx+=(x-rx)*.17;ry+=(y-ry)*.17;ring.style.transform='translate3d('+rx+'px,'+ry+'px,0) translate(-50%,-50%)';if(Math.abs(x-rx)+Math.abs(y-ry)>.2)raf=requestAnimationFrame(follow);else raf=0})},{passive:true});
        document.querySelectorAll('a,button,input,textarea,select').forEach(el=>{el.addEventListener('pointerenter',()=>document.body.classList.add('cursor-hover'));el.addEventListener('pointerleave',()=>document.body.classList.remove('cursor-hover'))});
        window.addEventListener('pointerdown',()=>{document.body.classList.add('cursor-click');window.setTimeout(()=>document.body.classList.remove('cursor-click'),180)},{passive:true});
      }
    }
  })();
  </script><script src="/chat.js"></script>
</body>
</html>`;
}

function renderSocialPage(data) {
  const p=data.profile||{}; const posts=(data.socialPosts||[]).map(post=>`<article class="social-post">${post.image?`<img src="${sanitizeUrl(post.image)}" alt="${escapeHtml(post.title)}" loading="lazy">`:''}<div class="social-post-body"><p class="eyebrow">${escapeHtml(post.date||'')}</p><h2>${escapeHtml(post.title)}</h2><p>${escapeHtml(post.text)}</p>${post.url?`<a class="btn-link" href="${sanitizeUrl(post.url)}" target="_blank" rel="noopener">Open original post ↗</a>`:''}</div></article>`).join('');
  const socialImages=p.socialImages||{};
  const githubMatch=String(p.github||'').match(/github\.com\/([A-Za-z0-9-]+)/i);
  const githubAvatar=githubMatch?`https://github.com/${githubMatch[1]}.png?size=160`:'';
  const socials=[['GitHub',p.github,socialImages.github||githubAvatar,'GH'],['LinkedIn',p.linkedin,socialImages.linkedin,'in'],['YouTube',p.youtube,socialImages.youtube,'YT'],['Instagram',p.instagram,socialImages.instagram,'IG'],['Facebook',p.facebook,socialImages.facebook,'f'],['X',p.x,socialImages.x,'X']].filter(x=>x[1]);
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Social & Updates — ${escapeHtml(p.name||'Portfolio')}</title><link rel="stylesheet" href="/style.css"></head><body><header class="navbar"><div class="container nav-inner"><a class="brand" href="/">${escapeHtml(p.name||'Portfolio')}<span class="dot">.</span></a><nav class="nav-links"><a href="/">Home</a><button class="theme-toggle" data-theme-toggle>☼ / ☾</button></nav></div></header><main class="container social-page"><p class="eyebrow">CONNECT & FOLLOW</p><h1 class="section-title">Social profiles & latest updates</h1><div class="social-links-grid">${socials.map(x=>`<a class="social-link-card" href="${sanitizeUrl(x[1])}" target="_blank" rel="noopener"><div class="social-profile-head">${x[2]?`<img class="social-avatar" src="${sanitizeUrl(x[2])}" alt="${escapeHtml(x[0])} profile photo" loading="lazy" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'social-avatar social-avatar-fallback',textContent:'${escapeHtml(x[3])}'}))">`:`<span class="social-avatar social-avatar-fallback" aria-hidden="true">${escapeHtml(x[3])}</span>`}<span class="social-platform">${escapeHtml(x[0])}</span></div><strong>${escapeHtml(p.name||'Hasnain Maqsood')}</strong><span>View real profile ↗</span></a>`).join('')}</div><h2 class="section-title">Latest posts</h2><p class="muted">Updates, project launches and work in progress.</p><div class="social-posts-grid">${posts||'<div class="glass-card"><p>No updates published yet. Check back soon.</p></div>'}</div></main><script>(()=>{const r=document.documentElement,t=localStorage.getItem('portfolio-theme');if(t==='light'||t==='dark')r.dataset.theme=t;const sync=()=>document.querySelectorAll('[data-theme-toggle]').forEach(b=>{b.textContent=r.dataset.theme==='light'?'☾ Dark':'☀ Light'});sync();document.querySelectorAll('[data-theme-toggle]').forEach(b=>b.addEventListener('click',()=>{r.dataset.theme=r.dataset.theme==='light'?'dark':'light';localStorage.setItem('portfolio-theme',r.dataset.theme);sync()}));if(!matchMedia('(prefers-reduced-motion: reduce)').matches){document.querySelectorAll('.social-post,.social-link-card').forEach(e=>e.classList.add('reveal-ready'));if('IntersectionObserver'in window){const o=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-visible');o.unobserve(e.target)}}),{threshold:.12});document.querySelectorAll('.reveal-ready').forEach(e=>o.observe(e))}if(matchMedia('(pointer:fine)').matches){const d=document.createElement('span'),g=document.createElement('span');d.className='cursor-dot';g.className='cursor-ring';document.body.append(d,g);let x=-100,y=-100,rx=-100,ry=-100;addEventListener('pointermove',e=>{x=e.clientX;y=e.clientY;d.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%)';requestAnimationFrame(()=>{rx+=(x-rx)*.2;ry+=(y-ry)*.2;g.style.transform='translate3d('+rx+'px,'+ry+'px,0) translate(-50%,-50%)'})},{passive:true});addEventListener('pointerdown',()=>{document.body.classList.add('cursor-click');setTimeout(()=>document.body.classList.remove('cursor-click'),180)},{passive:true})}}})()</script></body></html>`;
}
module.exports = { renderPortfolioPage, renderSocialPage };
