const store = require('./store');
const makeId = prefix => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2,8)}`;
const clean = value => String(value ?? '').trim();
function getPortfolioData() { return store.getContent(); }
function updateProfile(input) {
  const data = getPortfolioData();
  for (const key of ['name','role','tagline','bio','location','email','availability','github','linkedin','youtube','instagram','facebook','x','phone','website','photo']) {
    if (input[key] !== undefined) data.profile[key] = clean(input[key]);
  }
  if (input.socialImages && typeof input.socialImages === 'object') data.profile.socialImages = { ...(data.profile.socialImages || {}), ...input.socialImages };
  store.saveContent(data); return data.profile;
}
function updateSkills(input) {
  const data = getPortfolioData();
  data.skills = (Array.isArray(input) ? input : String(input || '').split(',')).map(clean).filter(Boolean);
  store.saveContent(data); return data.skills;
}
function addProject(input) {
  const data = getPortfolioData();
  const item = { id: makeId('project'), title: clean(input.title), description: clean(input.description), tags: (Array.isArray(input.tags) ? input.tags : String(input.tags || '').split(',')).map(clean).filter(Boolean), liveUrl: clean(input.liveUrl), repoUrl: clean(input.repoUrl), image: clean(input.image), featured: input.featured === true || input.featured === 'true' };
  data.projects.unshift(item); store.saveContent(data); return item;
}
function updateProject(id, input) {
  const data = getPortfolioData(); const item = data.projects.find(p => p.id === id); if (!item) return null;
  for (const key of ['title','description','liveUrl','repoUrl','image']) if (input[key] !== undefined) item[key] = clean(input[key]);
  if (input.tags !== undefined) item.tags = (Array.isArray(input.tags) ? input.tags : String(input.tags).split(',')).map(clean).filter(Boolean);
  if (input.featured !== undefined) item.featured = input.featured === true || input.featured === 'true';
  store.saveContent(data); return item;
}
function deleteProject(id) { const data = getPortfolioData(); const n = data.projects.length; data.projects = data.projects.filter(p => p.id !== id); if (n === data.projects.length) return false; store.saveContent(data); return true; }
function addCertificate(input) { const data = getPortfolioData(); const item = { id: makeId('cert'), title: clean(input.title), issuer: clean(input.issuer), date: clean(input.date), credentialUrl: clean(input.credentialUrl), image: clean(input.image) }; data.certificates.unshift(item); store.saveContent(data); return item; }
function deleteCertificate(id) { const data = getPortfolioData(); const n = data.certificates.length; data.certificates = data.certificates.filter(x => x.id !== id); if (n === data.certificates.length) return false; store.saveContent(data); return true; }
function addSocialPost(input) { const data=getPortfolioData(); const item={id:makeId('post'),title:clean(input.title),text:clean(input.text),url:clean(input.url),image:clean(input.image),date:clean(input.date)||new Date().toISOString().slice(0,10)}; data.socialPosts=data.socialPosts||[]; data.socialPosts.unshift(item); store.saveContent(data); return item; }
function deleteSocialPost(id) { const data=getPortfolioData(); data.socialPosts=(data.socialPosts||[]).filter(x=>x.id!==id); store.saveContent(data); }
function saveCollection(key, input) { const data = getPortfolioData(); data[key] = input; store.saveContent(data); }
module.exports = { getPortfolioData, updateProfile, updateSkills, addProject, updateProject, deleteProject, addCertificate, deleteCertificate, addSocialPost, deleteSocialPost, saveCollection };
