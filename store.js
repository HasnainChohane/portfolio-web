
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// =====================================================
// STORAGE CONFIGURATION
// =====================================================

const DATA_DIR = path.resolve(
  process.env.DATA_DIR || path.join(__dirname, 'data')
);

const CONTENT_FILE = path.join(DATA_DIR, 'content.json');
const ENQUIRIES_FILE = path.join(DATA_DIR, 'enquiries.json');

// =====================================================
// DEFAULT PORTFOLIO CONTENT
// =====================================================

const DEFAULT_CONTENT = {
  profile: {
    name: 'Muhammad Hasnain Maqsood',
    role: 'BS Software Engineering | AI & Machine Learning',
    tagline: 'Building practical software, AI-powered applications and intelligent systems with Python and modern web technologies.',
    bio: 'Software Engineering student at Thal University Bhakkar, interested in AI and machine learning, backend development, web applications and problem solving. I enjoy turning practical ideas into useful software.',
    location: 'Bhakkar, Punjab, Pakistan',
    email: '',
    availability: 'Open to Freelance & Full-Time Opportunities',
    photo: '',
    website: '',
    github: 'https://github.com/HasnainChohane/',
    linkedin: 'https://www.linkedin.com/in/hasnainmaqsood/',
    youtube: 'https://www.youtube.com/@theaibuildercode',
    instagram: '',
    facebook: '',
    x: '',
    phone: ''
  },

  skills: [
    'Python',
    'C++',
    'JavaScript',
    'SQL',
    'OOP',
    'Data Structures & Algorithms',
    'HTML & CSS',
    'React Native',
    'Streamlit',
    'NumPy',
    'Machine Learning',
    'WordPress',
    'Git'
  ],

  experience: [
    {
      id: 'exp-wordpress',
      role: 'WordPress Developer',
      company: "Mani's Soft, Bhakkar",
      period: 'Approximately 1 year',
      description: 'Worked on WordPress website development and maintenance.'
    },
    {
      id: 'exp-seo',
      role: 'WordPress SEO (Part-time)',
      company: 'Ecomoxygen',
      period: 'Part-time',
      description: 'Worked on WordPress SEO tasks and website optimisation.'
    }
  ],

  education: [
    {
      id: 'edu-bsse',
      degree: 'BS Software Engineering — 5th Semester',
      institution: 'Thal University Bhakkar',
      period: 'Current',
      details: 'CGPA: 3.52 / 4.00'
    }
  ],

  certificates: [],
  socialPosts: [],

  projects: [
    {
      id: 'proj-resume',
      title: 'AI Resume Analyzer',
      description: 'A Streamlit application that analyses resumes, extracts information from PDF files and provides AI-assisted feedback using Python and Groq.',
      tags: [
        'Python',
        'Streamlit',
        'Groq AI',
        'PyMuPDF'
      ],
      liveUrl: '',
      repoUrl: 'https://github.com/HasnainChohane/',
      image: '',
      featured: true
    },
    {
      id: 'proj-teacher',
      title: 'AI-Powered Teacher Management System',
      description: 'A teacher-focused application with RAG-assisted quiz and exam generation from course notes, rubric-based assignment evaluation, attendance and class management.',
      tags: [
        'Python',
        'Streamlit',
        'LangChain',
        'RAG',
        'Pydantic'
      ],
      liveUrl: '',
      repoUrl: 'https://github.com/HasnainChohane/',
      image: '',
      featured: true
    },
    {
      id: 'proj-har',
      title: 'Human Activity Recognition',
      description: 'A machine-learning project using smartphone accelerometer and gyroscope measurements to classify six human activities with a Random Forest model.',
      tags: [
        'Python',
        'Machine Learning',
        'Random Forest',
        'UCI HAR'
      ],
      liveUrl: '',
      repoUrl: 'https://github.com/HasnainChohane/',
      image: '',
      featured: false
    }
  ]
};

// =====================================================
// INITIALIZE STORAGE
// =====================================================

function ensureStore() {
  fs.mkdirSync(DATA_DIR, {
    recursive: true
  });

  if (!fs.existsSync(CONTENT_FILE)) {
    fs.writeFileSync(
      CONTENT_FILE,
      JSON.stringify(DEFAULT_CONTENT, null, 2),
      'utf8'
    );
  }

  if (!fs.existsSync(ENQUIRIES_FILE)) {
    fs.writeFileSync(
      ENQUIRIES_FILE,
      JSON.stringify([], null, 2),
      'utf8'
    );
  }
}

// =====================================================
// SAFE FILE WRITING
// =====================================================

function writeJSON(file, data) {
  ensureStore();

  const temporaryFile =
    `${file}.${process.pid}.${crypto.randomUUID()}.tmp`;

  fs.writeFileSync(
    temporaryFile,
    JSON.stringify(data, null, 2),
    'utf8'
  );

  fs.renameSync(temporaryFile, file);

  return data;
}

// =====================================================
// PORTFOLIO CONTENT STORAGE
// =====================================================

function getContent() {
  ensureStore();

  try {
    const raw = fs.readFileSync(
      CONTENT_FILE,
      'utf8'
    );

    const data = JSON.parse(raw);

    if (!data.profile || typeof data.profile !== 'object') {
      data.profile = { ...DEFAULT_CONTENT.profile };
    }

    if (!Array.isArray(data.skills)) {
      data.skills = [];
    }

    for (const key of [
      'experience',
      'education',
      'certificates',
      'socialPosts',
      'projects'
    ]) {
      if (!Array.isArray(data[key])) {
        data[key] = [];
      }
    }

    if (data.profile.photo === undefined) {
      data.profile.photo = '';
    }

    return data;

  } catch (error) {
    console.error(
      'Error reading portfolio content:',
      error
    );

    throw error;
  }
}

function saveContent(newContent) {
  if (
    !newContent ||
    typeof newContent !== 'object' ||
    Array.isArray(newContent)
  ) {
    throw new Error('Invalid portfolio content.');
  }

  return writeJSON(CONTENT_FILE, newContent);
}

function resetContent() {
  return saveContent(DEFAULT_CONTENT);
}

// =====================================================
// CONTACT ENQUIRY STORAGE
// =====================================================

function getEnquiries() {
  ensureStore();

  try {
    const raw = fs.readFileSync(
      ENQUIRIES_FILE,
      'utf8'
    );

    const enquiries = JSON.parse(raw);

    if (!Array.isArray(enquiries)) {
      throw new Error(
        'Enquiries file must contain an array.'
      );
    }

    return enquiries.sort((a, b) => {
      return new Date(b.createdAt) -
        new Date(a.createdAt);
    });

  } catch (error) {
    console.error(
      'Error reading enquiries:',
      error
    );

    throw error;
  }
}

function saveEnquiries(enquiries) {
  if (!Array.isArray(enquiries)) {
    throw new Error('Invalid enquiries data.');
  }

  return writeJSON(ENQUIRIES_FILE, enquiries);
}

// =====================================================
// ADD CONTACT ENQUIRY
// =====================================================

function addEnquiry(input = {}) {
  const name = String(input.name || '').trim();
  const email = String(input.email || '').trim();
  const phone = String(input.phone || '').trim();
  const message = String(input.message || '').trim();

  if (!name || !email || !message) {
    throw new Error(
      'Name, email and message are required.'
    );
  }

  const enquiries = getEnquiries();

  const enquiry = {
    id: crypto.randomUUID(),
    name,
    email,
    phone,
    message,
    createdAt: new Date().toISOString(),
    updatedAt: null,
    isRead: false,
    emailStatus: 'Pending'
  };

  enquiries.unshift(enquiry);

  saveEnquiries(enquiries);

  return enquiry;
}

// =====================================================
// GET SINGLE ENQUIRY
// =====================================================

function getEnquiryById(id) {
  return getEnquiries().find(
    enquiry => String(enquiry.id) === String(id)
  ) || null;
}

// =====================================================
// UPDATE ENQUIRY
// =====================================================

function updateEnquiry(id, updates = {}) {
  const enquiries = getEnquiries();

  const index = enquiries.findIndex(
    enquiry => String(enquiry.id) === String(id)
  );

  if (index === -1) {
    throw new Error('Enquiry not found.');
  }

  const allowedFields = [
    'name',
    'email',
    'phone',
    'message',
    'isRead',
    'emailStatus'
  ];

  for (const field of allowedFields) {
    if (
      Object.prototype.hasOwnProperty.call(
        updates,
        field
      )
    ) {
      enquiries[index][field] = updates[field];
    }
  }

  enquiries[index].updatedAt =
    new Date().toISOString();

  saveEnquiries(enquiries);

  return enquiries[index];
}

// =====================================================
// DELETE ENQUIRY
// =====================================================

function deleteEnquiry(id) {
  const enquiries = getEnquiries();

  const filtered = enquiries.filter(
    enquiry => String(enquiry.id) !== String(id)
  );

  if (filtered.length === enquiries.length) {
    return false;
  }

  saveEnquiries(filtered);

  return true;
}

// =====================================================
// MARK READ / UNREAD
// =====================================================

function markEnquiryRead(id) {
  return updateEnquiry(id, {
    isRead: true
  });
}

function markEnquiryUnread(id) {
  return updateEnquiry(id, {
    isRead: false
  });
}

// =====================================================
// EXPORT ALL FUNCTIONS
// =====================================================

module.exports = {
  // Portfolio content
  getContent,
  saveContent,
  resetContent,

  // Contact enquiries
  getEnquiries,
  getEnquiryById,
  addEnquiry,
  updateEnquiry,
  deleteEnquiry,
  markEnquiryRead,
  markEnquiryUnread
};
