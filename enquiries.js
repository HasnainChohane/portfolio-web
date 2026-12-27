
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const ENQUIRY_FILE = path.join(DATA_DIR, 'enquiries.json');

function ensureFile() {
  fs.mkdirSync(DATA_DIR, { recursive: true });

  if (!fs.existsSync(ENQUIRY_FILE)) {
    fs.writeFileSync(ENQUIRY_FILE, '[]', 'utf8');
  }
}

function getEnquiries() {
  ensureFile();

  try {
    const data = JSON.parse(fs.readFileSync(ENQUIRY_FILE, 'utf8'));
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error('Unable to read enquiries:', error);
    return [];
  }
}

function saveEnquiries(enquiries) {
  ensureFile();

  fs.writeFileSync(
    ENQUIRY_FILE,
    JSON.stringify(enquiries, null, 2),
    'utf8'
  );

  return enquiries;
}

function addEnquiry(input) {
  const enquiries = getEnquiries();

  const enquiry = {
    id: crypto.randomUUID(),
    name: String(input.name || '').trim(),
    email: String(input.email || '').trim(),
    phone: String(input.phone || '').trim(),
    message: String(input.message || '').trim(),
    emailStatus: 'Pending',
    status: 'New',
    createdAt: new Date().toISOString()
  };

  enquiries.unshift(enquiry);
  saveEnquiries(enquiries);

  return enquiry;
}

function updateEnquiry(id, updates) {
  const enquiries = getEnquiries();
  const enquiry = enquiries.find(item => item.id === id);

  if (!enquiry) return null;

  for (const key of ['emailStatus', 'status']) {
    if (updates[key] !== undefined) {
      enquiry[key] = String(updates[key]);
    }
  }

  saveEnquiries(enquiries);
  return enquiry;
}

function deleteEnquiry(id) {
  const enquiries = getEnquiries();
  const filtered = enquiries.filter(item => item.id !== id);

  if (filtered.length === enquiries.length) return false;

  saveEnquiries(filtered);
  return true;
}

module.exports = {
  getEnquiries,
  addEnquiry,
  updateEnquiry,
  deleteEnquiry
};
