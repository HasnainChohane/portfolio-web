const fs = require('fs');
const path = require('path');
const DATA_DIR = path.resolve(process.env.DATA_DIR || path.join(__dirname, 'data'));
const FILE = path.join(DATA_DIR, 'contact-messages.json');
function ensure() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(FILE)) fs.writeFileSync(FILE, '[]', 'utf8');
}
function listMessages() {
  ensure();
  try { const value = JSON.parse(fs.readFileSync(FILE, 'utf8')); return Array.isArray(value) ? value : []; }
  catch (error) { console.error('Could not read contact messages:', error.message); return []; }
}
function writeMessages(items) { ensure(); const temp = `${FILE}.tmp`; fs.writeFileSync(temp, JSON.stringify(items, null, 2), 'utf8'); fs.renameSync(temp, FILE); }
function addMessage({ name, email, phone, message }) {
  const items = listMessages();
  const item = { id: `contact-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, name, email, phone, message, createdAt: new Date().toISOString(), status: 'unread', emailStatus: 'pending', confirmationStatus: 'pending' };
  items.unshift(item); writeMessages(items); return item;
}
function updateEmailStatus(id, status) { const items = listMessages(); const item = items.find(x => x.id === id); if (!item) return; item.emailStatus = status; writeMessages(items); }
function updateConfirmationStatus(id, status) { const items = listMessages(); const item = items.find(x => x.id === id); if (!item) return; item.confirmationStatus = status; writeMessages(items); }
function markRead(id) { const items = listMessages(); const item = items.find(x => x.id === id); if (!item) return; item.status = 'read'; writeMessages(items); }
function deleteMessage(id) { const items = listMessages(); const next = items.filter(x => x.id !== id); if (next.length !== items.length) writeMessages(next); }
module.exports = { listMessages, addMessage, updateEmailStatus, updateConfirmationStatus, markRead, deleteMessage };
