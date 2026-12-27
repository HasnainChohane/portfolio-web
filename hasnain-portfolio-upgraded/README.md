# Hasnain — Professional Portfolio

A responsive personal portfolio and lightweight CMS built with **Node.js, Express, HTML, CSS and vanilla JavaScript**. It includes a dark portfolio interface, editable content dashboard, contact inbox, optional Groq AI assistant, optional Resend email delivery and Docker support.

## Features

- Responsive portfolio with refreshed hero, availability, about, skills, projects, education, experience and contact sections.
- Prominent GitHub, LinkedIn and LeetCode profile cards on the homepage and profile links in the footer.
- Floating AI portfolio assistant powered optionally by the Groq API.
- Password-protected `/admin` dashboard to edit portfolio content, add projects with image thumbnails, upload PDF/image certificates, and review/delete contact messages.
- JSON persistence in `data/content.json` and `data/messages.json`.
- Contact form with input limits, basic email validation, honeypot spam field and request rate limiting.
- Signed, HTTP-only admin session cookie, CSRF checks on admin POST actions, security headers and output escaping.
- Resend email notifications for every valid contact-form submission, including sender details and message content. Messages are saved in the admin inbox even when email delivery is not configured or the provider is temporarily unavailable.
- Docker image runs as a non-root user and supports a persistent data volume.

## Requirements

- Node.js 22.9 or newer
- npm

## Run locally

```bash
npm install
cp .env.example .env
```

Edit `.env` and set a unique admin password of at least 12 characters. Set a random session secret:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Copy the generated value into `SESSION_SECRET`, then start:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The production-style start command is `npm start`.

Run JavaScript syntax checks with:

```bash
npm run check
```

## Configure your portfolio

The initial profile is in `content.js`. It is prefilled with Hasnain's supplied education, skills and project context. Review every item and replace any project link that does not point to its exact repository before publishing.

You can also update content after signing in at:

```text
http://localhost:3000/admin
```

The dashboard includes dedicated upload forms for projects and certificates. Add a project with its title, description, tags, repository/demo URL and optional image (JPG, PNG, WEBP or GIF; maximum 10 MB). Upload certificates as PDF or image files (maximum 10 MB). Uploaded files are stored in `DATA_DIR/uploads` and served publicly so visitors can view them. Back up this folder together with your JSON data.

The general content editor uses one item per line for list fields. Its format is shown above each field:

- Social links: `Label | https://url`
- Stats: `Value | Label`
- Skills: `Group | skill, skill`
- Projects: `Title | Description | tag, tag | https://url`
- Education: `Course | Institution | Details`
- Experience: `Role | Organisation | Duration`

Avoid using the `|` character inside a field value because it separates columns.

## Optional AI assistant (Groq)

1. Create an API key in the [Groq Console](https://console.groq.com/).
2. Set `GROQ_API_KEY` in `.env`.
3. Optionally set `GROQ_MODEL` and `CHAT_DAILY_LIMIT`.
4. Restart the server.

The assistant is instructed to answer from the portfolio data only. API use may incur charges; configure provider limits. Without a key, the chat widget remains visible and directs visitors to the contact form.

## Email notifications for contact form (Resend)

When a visitor submits the contact form, the app saves the message in the admin inbox and sends an email notification to your chosen inbox. The notification includes the visitor's name, email address, submission time and full message. The email's Reply action is addressed to the visitor.

1. Create a free account at [Resend](https://resend.com/) and create an API key.
2. Verify a domain in Resend and add the sender address you want to use.
3. Open `.env` and set these values:

```env
MAIL_TO=your-real-inbox@example.com
RESEND_API_KEY=re_xxxxxxxxxxxxxxxxx
MAIL_FROM=Hasnain Portfolio <hello@your-verified-domain.com>
```

4. Replace `your-real-inbox@example.com` with the inbox where you want to receive enquiries. `MAIL_FROM` must use a sender/domain verified in your Resend account. The Resend onboarding sender is restricted and is suitable only for testing.
5. Restart the app with `npm run dev`.
6. Submit a test message through your portfolio contact form and check your inbox (including Spam).

**Important:** Email cannot be activated until you add your own destination email and Resend API key in `.env`. Keep `.env` private and never commit it to GitHub. If Resend is unavailable or not configured, the visitor's message is still saved in the dashboard inbox.

## Data and backups

The app stores data in `DATA_DIR` (default: `./data`). Back up this directory regularly. The initial `content.js` values are used until the admin dashboard saves `content.json`. If the app is deployed on an ephemeral filesystem, data may be lost on restart or redeploy; attach a persistent disk/volume and set `DATA_DIR` to its mount path.

## Docker

```bash
docker build -t hasnain-portfolio .
docker run --name hasnain-portfolio \
  --env-file .env \
  -p 3000:3000 \
  -v portfolio-data:/app/data \
  -d hasnain-portfolio
```

## Deploy

Deploy as a Node web service on Render, Railway, Fly.io or another Node-compatible host:

- Build command: `npm ci`
- Start command: `npm start`
- Set `NODE_ENV=production`.
- Set `ADMIN_PASSWORD` and a strong, persistent `SESSION_SECRET`.
- Set a persistent volume and `DATA_DIR` if the platform filesystem is ephemeral.
- Add optional Groq and Resend credentials as platform environment variables, not in source control.
- Configure trusted proxy handling only if required by your host (`TRUST_PROXY=1`).

## Security notes

This is a lightweight portfolio CMS, not a multi-user enterprise CMS. Use a unique admin password and secret, HTTPS in production, keep Node.js updated, restrict access to environment variables, and back up the data directory. The built-in in-memory rate limits reset when the process restarts and are per application instance. For high-traffic production use, consider a shared rate-limit store and persistent database.
