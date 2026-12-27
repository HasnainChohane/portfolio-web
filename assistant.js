const content = require('./content');

async function generateReply(userMessage) {
  const msg = String(userMessage || '').trim();
  if (!msg) return 'Please ask a question about my skills, projects, or experience!';

  const data = content.getPortfolioData();
  const { profile, skills, projects } = data;

  // Optional Groq API integration if key is set
  if (process.env.GROQ_API_KEY && process.env.GROQ_API_KEY !== 'your_groq_api_key_optional') {
    try {
      const systemPrompt = `You are the portfolio assistant for ${profile.name} (${profile.role}). Answer concisely and professionally using only this data: Bio: ${profile.bio}. Location: ${profile.location}. Availability: ${profile.availability}. Email: ${profile.email}. Skills: ${skills.join(', ')}. Projects: ${projects.map(p => `${p.title}: ${p.description} (${p.tags.join(', ')})`).join(' | ')}.`;

      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: 'llama-3.1-8b-instant',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: msg }
          ],
          max_tokens: 220,
          temperature: 0.5
        })
      });

      if (response.ok) {
        const json = await response.json();
        const reply = json.choices?.[0]?.message?.content;
        if (reply) return reply.trim();
      }
    } catch (err) {
      console.error('Groq API fallback triggered:', err.message);
    }
  }

  // Smart rule-based fallback grounded in live portfolio data
  const q = msg.toLowerCase();
  if (q.includes('skill') || q.includes('tech') || q.includes('stack') || q.includes('know')) {
    return `${profile.name} works with: ${skills.join(', ')}.`;
  }
  if (q.includes('project') || q.includes('work') || q.includes('build') || q.includes('built')) {
    const list = projects.slice(0, 3).map(p => `• ${p.title}: ${p.description}`).join('\n');
    return `Here are ${profile.name}'s highlighted projects:\n${list}`;
  }
  if (q.includes('contact') || q.includes('email') || q.includes('hire') || q.includes('available')) {
    return `${profile.name} is currently "${profile.availability}". You can reach out directly at ${profile.email}.`;
  }
  if (q.includes('who') || q.includes('about') || q.includes('bio')) {
    return `${profile.name} is a ${profile.role} based in ${profile.location}. ${profile.bio}`;
  }

  return `Hi! I'm ${profile.name}'s portfolio assistant. Ask me about ${profile.name}'s skills (${skills.slice(0, 3).join(', ')}...), recent projects, or how to get in touch!`;
}

module.exports = { generateReply };
