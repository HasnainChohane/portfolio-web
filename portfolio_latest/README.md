# Hasnain Maqsood — Portfolio CMS

A Node.js and Express portfolio with a password-protected admin dashboard, project and certificate image uploads, social profile management, a social updates page, contact email notifications, and persistent visitor enquiries.

## Run locally

```bash
npm install
cp .env.example .env
npm start
```

Open `http://localhost:3000`. Admin login: `http://localhost:3000/admin/login`.

## Admin features

- Edit profile, skills, education and experience.
- Upload a profile image and real account profile photos for GitHub, LinkedIn, YouTube, Instagram, Facebook and X. You can upload the account photo or provide a direct public image URL for each platform.
- Add, edit, feature and delete projects, including a project cover image, technology tags, repository and live-demo links.
- Upload certificate images and credential links.
- Publish curated social updates and thumbnails at `/social`.
- View every contact-form submission at `/admin#enquiries`, including visitor name, email, phone, message, received time, read status, owner-notification delivery status and visitor-confirmation delivery status. Mark messages as read or delete them.

GitHub's public avatar is loaded automatically from the configured GitHub username unless you provide a custom image. LinkedIn, YouTube, Instagram, Facebook and X profile photos can be uploaded in the dashboard or set with a direct public image URL. The application does not scrape private/social-platform pages or substitute an unrelated person’s photo.

## Contact enquiries

Valid submissions are written to `DATA_DIR/contact-messages.json` before email delivery is attempted. Therefore an SMTP outage does not discard visitor details. The admin dashboard is the source of truth for enquiries; email is an additional notification channel. Contact records are private and only rendered inside the authenticated admin dashboard.

The contact form attempts the owner notification and the visitor's branded acknowledgement independently, so a failure sending one does not prevent attempting the other. Configure either Resend or Gmail SMTP in `.env`.

### Gmail SMTP

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-gmail-address@gmail.com
SMTP_PASS=your-google-app-password
CONTACT_TO=your-inbox@gmail.com
```

Use a Google App Password, not your normal account password. Keep `.env` out of source control.

### Resend

```env
RESEND_API_KEY=re_your_api_key
MAIL_TO=your-inbox@gmail.com
MAIL_FROM=Portfolio Contact <portfolio@yourverifieddomain.com>
```

Verify the sender domain in Resend before sending production mail.

## Production deployment

Set `NODE_ENV=production`, a unique `ADMIN_PASSWORD` of at least 12 characters, and a new random `SESSION_SECRET` of at least 32 characters. Mount a persistent writable disk at `DATA_DIR` (for example `/app/data`). This directory stores uploaded media, portfolio content, sessions and visitor enquiries. Back it up regularly and restrict filesystem access because it contains personal contact details.

Do not commit `.env`, `data/`, or uploaded visitor information to Git.
