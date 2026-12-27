const fs = require('fs');
const path = require('path');

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'content.json');

const DEFAULT_CONTENT = {
  profile: {
    name: 'Muhammad Hasnain Maqsood',
    role: 'BS Software Engineering | AI & Machine Learning',
    tagline: 'Building practical software, AI-powered applications and intelligent systems with Python and modern web technologies.',
    bio: 'Software Engineering student at Thal University Bhakkar, interested in AI and machine learning, backend development, web applications and problem solving. I enjoy turning practical ideas into useful software.',
    location: 'Bhakkar, Punjab, Pakistan',
    email: '',
    availability: 'Open to Freelance & Full-Time Opportunities',
    photo: '', socialImages: { github: '', linkedin: '', youtube: '', instagram: '', facebook: '', x: '' }, website: '',
    github: 'https://github.com/HasnainChohane/',
    linkedin: 'https://www.linkedin.com/in/hasnainmaqsood/',
    youtube: 'https://www.youtube.com/@theaibuildercode', instagram: '', facebook: '', x: '', phone: ''
  },
  skills: [
    'Python', 'C++', 'JavaScript', 'SQL', 'OOP', 'Data Structures & Algorithms',
    'HTML & CSS', 'React Native', 'Streamlit', 'NumPy', 'Machine Learning', 'WordPress', 'Git'
  ],
  experience: [
    { id: 'exp-wordpress', role: 'WordPress Developer', company: "Mani's Soft, Bhakkar", period: 'Approximately 1 year', description: 'Worked on WordPress website development and maintenance.' },
    { id: 'exp-seo', role: 'WordPress SEO (Part-time)', company: 'Ecomoxygen', period: 'Part-time', description: 'Worked on WordPress SEO tasks and website optimisation.' }
  ],
  education: [
    { id: 'edu-bsse', degree: 'BS Software Engineering — 5th Semester', institution: 'Thal University Bhakkar', period: 'Current', details: 'CGPA: 3.52 / 4.00' }
  ],
  certificates: [],
  socialPosts: [],
  projects: [
    { id: 'proj-resume', title: 'AI Resume Analyzer', description: 'A Streamlit application that analyses resumes, extracts information from PDF files and provides AI-assisted feedback using Python and Groq.', tags: ['Python', 'Streamlit', 'Groq AI', 'PyMuPDF'], liveUrl: '', repoUrl: 'https://github.com/HasnainChohane/', image: '', featured: true },
    { id: 'proj-teacher', title: 'AI-Powered Teacher Management System', description: 'A teacher-focused application with RAG-assisted quiz and exam generation from course notes, rubric-based assignment evaluation, attendance and class management.', tags: ['Python', 'Streamlit', 'LangChain', 'RAG', 'Pydantic'], liveUrl: '', repoUrl: 'https://github.com/HasnainChohane/', image: '', featured: true },
    { id: 'proj-har', title: 'Human Activity Recognition', description: 'A machine-learning project using smartphone accelerometer and gyroscope measurements to classify six human activities with a Random Forest model.', tags: ['Python', 'Machine Learning', 'Random Forest', 'UCI HAR'], liveUrl: '', repoUrl: 'https://github.com/HasnainChohane/', image: '', featured: false }
  ]};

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
    const data = JSON.parse(raw);
    for (const key of ['experience', 'education', 'certificates', 'socialPosts']) if (!Array.isArray(data[key])) data[key] = [];
    if (data.profile && data.profile.photo === undefined) data.profile.photo = '';
    if (data.profile && !data.profile.socialImages) data.profile.socialImages = {};
    if (!Array.isArray(data.projects)) data.projects = [];
    if (!Array.isArray(data.skills)) data.skills = [];
    return data;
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

module.exports = {
  getContent,
  saveContent,
  resetContent
};
