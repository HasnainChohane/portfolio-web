const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'content.json');
const ENQUIRIES_FILE = path.join(DATA_DIR, 'enquiries.json');

const DEFAULT_CONTENT = {
  profile: {
    name: 'Hasnain Chohan',
    role: 'Full-Stack Software Engineer',
    tagline: 'Building scalable web applications, AI-powered tools, and intuitive user interfaces.',
    bio: 'I specialize in designing modern, high-performance web applications using Node.js, Python, and React. Passionate about clean software architecture, automation, and turning complex problems into seamless digital experiences.',
    location: 'Pakistan',
    email: 'hello@example.com',
    availability: 'Open to Freelance & Full-Time Opportunities',
    github: 'https://github.com',
    linkedin: 'https://linkedin.com'
  },
  skills: [
    'JavaScript (ES6+)',
    'Node.js & Express',
    'Python & Streamlit',
    'React JS',
    'System Architecture',
    'Docker & Nginx',
    'REST APIs',
    'SQL & NoSQL'
  ],
  projects: [
    {
      id: 'proj-1',
      title: 'Resume Intelligence Engine',
      description: 'AI-powered resume parser and analyzer built with Python, PyMuPDF, and Groq AI to extract insights and score candidate profiles.',
      tags: ['Python', 'Groq AI', 'Streamlit'],
      liveUrl: 'https://github.com',
      repoUrl: 'https://github.com',
      featured: true
    },
    {
      id: 'proj-2',
      title: 'Teacher & Student Management Portal',
      description: 'Modern SaaS dashboard featuring attendance analytics, subject grade tracking, automated watchlists, and multi-page workflows.',
      tags: ['Python', 'Streamlit', 'Analytics'],
      liveUrl: 'https://github.com',
      repoUrl: 'https://github.com',
      featured: true
    },
    {
      id: 'proj-3',
      title: 'High-Concurrency Node.js Cluster API',
      description: 'Scalable backend architecture utilizing Node.js worker clusters and Nginx load balancing to handle 1,000+ concurrent requests.',
      tags: ['Node.js', 'Nginx', 'Architecture'],
      liveUrl: 'https://github.com',
      repoUrl: 'https://github.com',
      featured: false
    }
  ]
};

function ensureStore() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(DEFAULT_CONTENT, null, 2), 'utf8');
  }
}

function getContent() {
  ensureStore();
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('Error reading content store, resetting to default:', err);
    saveContent(DEFAULT_CONTENT);
    return DEFAULT_CONTENT;
  }
}

function saveContent(newContent) {
  ensureStore();
  fs.writeFileSync(DATA_FILE, JSON.stringify(newContent, null, 2), 'utf8');
  return newContent;
}

function resetContent() {
  return saveContent(DEFAULT_CONTENT);
}


function ensureEnquiriesFile() {
  ensureStore();
  if (!fs.existsSync(ENQUIRIES_FILE)) {
    fs.writeFileSync(ENQUIRIES_FILE, '[]', 'utf8');
  }
}

function getEnquiries() {
  ensureEnquiriesFile();
  try {
    const parsed = JSON.parse(fs.readFileSync(ENQUIRIES_FILE, 'utf8'));
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error('Error reading enquiries store:', err);
    return [];
  }
}

function saveEnquiries(items) {
  ensureEnquiriesFile();
  fs.writeFileSync(ENQUIRIES_FILE, JSON.stringify(items, null, 2), 'utf8');
  return items;
}

function addEnquiry(input) {
  const enquiry = {
    id: require('crypto').randomUUID(),
    name: String(input.name || '').trim().slice(0, 120),
    email: String(input.email || '').trim().slice(0, 254),
    phone: String(input.phone || '').trim().slice(0, 50),
    message: String(input.message || '').trim().slice(0, 10000),
    createdAt: new Date().toISOString(),
    read: false,
    emailStatus: 'Pending'
  };
  const items = getEnquiries();
  items.unshift(enquiry);
  saveEnquiries(items);
  return enquiry;
}

function updateEnquiry(id, changes) {
  const items = getEnquiries();
  const index = items.findIndex(item => String(item.id) === String(id));
  if (index === -1) return null;
  items[index] = { ...items[index], ...changes, id: items[index].id };
  saveEnquiries(items);
  return items[index];
}

function deleteEnquiry(id) {
  const items = getEnquiries();
  const next = items.filter(item => String(item.id) !== String(id));
  saveEnquiries(next);
  return next.length !== items.length;
}

module.exports = {
  getContent,
  saveContent,
  resetContent,
  getEnquiries,
  addEnquiry,
  updateEnquiry,
  deleteEnquiry
};
