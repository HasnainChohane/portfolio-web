# Hasnain — Portfolio & Admin CMS

A responsive Node.js/Express portfolio with a private CMS, media uploads, light/dark themes, a social updates page and SMTP contact delivery.

## Features

- Public portfolio with profile photo, project cover images, certificate scans, skills, education and experience.
- Admin login at `/admin/login`; dashboard at `/admin`.
- Add, edit and delete projects; upload/replace project images.
- Upload certificate images and credential links.
- Edit profile, contact details, GitHub, LinkedIn, YouTube, Instagram, Facebook and X links.
- `/social` page with linked social profiles and latest updates managed from Admin → Social page updates. Posts support a thumbnail and a link to the original post/video.
- Dark/light theme switch persisted in the visitor's browser, responsive layout and subtle motion with reduced-motion support.
- Contact form collects visitor name, email, optional phone number and message, then emails it to the configured inbox using SMTP.
- Persistent JSON content, file-backed sessions and uploaded media. Optional Groq assistant.

> Social feed note: the social page displays posts you publish in the CMS. Automatic import of live posts from YouTube/Instagram/etc. requires each platform's approved API credentials and permissions; it is not represented as automatic in this build.

## Local setup

1. Install Node.js 20 or newer.
2. Extract the ZIP and run `npm install`.
3. Copy `.env.example` to `.env` and set a unique `ADMIN_PASSWORD` and a random `SESSION_SECRET`:
   ```bash
   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
   ```
4. Configure SMTP (see below).
5. Start with `npm start` and visit `http://localhost:3000`.

Admin: `http://localhost:3000/admin/login`  
Social page: `http://localhost:3000/social`

## Contact email setup (required for actual delivery)

Set these environment variables in `.env` locally or in your hosting provider's secret/environment settings:

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-inbox@gmail.com
SMTP_PASS=your-Google-App-Password
CONTACT_TO=your-inbox@gmail.com
MAIL_FROM=your-inbox@gmail.com
```

For Gmail, enable 2-Step Verification and create a Google App Password. Use that app password as `SMTP_PASS`, not your normal Google password. For another email provider, use its SMTP host, port and credentials. Keep all credentials private; never commit `.env`.

If SMTP is not configured or delivery fails, the form returns an error rather than claiming the message was emailed.

## Production deployment

Use a Node.js 20+ web service. Configure:

- `NODE_ENV=production`
- `ADMIN_PASSWORD` — unique, at least 12 characters
- `SESSION_SECRET` — random, at least 32 characters (48 random bytes recommended)
- `DATA_DIR` — absolute path on a persistent writable disk
- SMTP variables listed above
- `PORT` — usually supplied by the host
- `GROQ_API_KEY` — optional

Mount a persistent disk at `DATA_DIR`. Content, sessions and uploaded project/certificate/profile/social images are stored there. Without persistent storage, uploads and edits can be lost during redeploys/restarts. Multi-instance deployments need shared object storage and a shared session store.

The app listens on `0.0.0.0` and expects HTTPS to be terminated by the hosting platform. Do not use the development fallback session secret in production.

## Admin workflow

1. Sign in at `/admin/login` using `ADMIN_PASSWORD`.
2. Upload your profile photo and update profile/social URLs.
3. Add projects with a cover image; edit or delete projects in Manage Projects.
4. Upload certificate scans/images.
5. Publish posts with images and external links in Social page updates.
6. Add SMTP settings to your deployment environment to receive contact form submissions by email.

Supported uploads: JPEG, PNG, WEBP and GIF; maximum 5 MB per file.

## Contact form email behaviour

When a visitor submits the contact form, the server sends a formatted enquiry notification to `MAIL_TO` (or `CONTACT_TO`) and then sends the visitor a branded acknowledgement email. The acknowledgement is sent from the same configured sender and includes a reply-to address so the visitor can reply to the portfolio owner.

For Gmail SMTP, set `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=587`, `SMTP_SECURE=false`, `SMTP_USER` to the Gmail account, and `SMTP_PASS` to that account's Google App Password. With Gmail SMTP, the authenticated `SMTP_USER` is used as the sender address. For Resend, configure a valid API key and a verified sender in `MAIL_FROM`.

The public portfolio uses a responsive black/red dark theme and white/red light theme, an enhanced contact layout, reduced-motion-aware section animations, and a desktop-only cursor follower. Mobile/touch users retain the native cursor and controls.
