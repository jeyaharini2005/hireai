const OpenAI = require('openai');

let openai;
const getClient = () => {
  if (!openai) {
    if (!process.env.OPENAI_API_KEY) throw new Error('OPENAI_API_KEY not set');
    openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return openai;
};

/**
 * Generate interview questions via GPT-4o.
 * Returns array of { q, topic, diff } objects.
 */
async function generateInterviewQuestions({ role, count = 5, difficulty = 'Medium', skills = '' }) {
  const client = getClient();

  const systemPrompt = `You are an expert technical interviewer. 
Return ONLY valid JSON — an array of ${count} interview question objects.
Each object: { "q": "<question text>", "topic": "<short topic>", "diff": "<Easy|Medium|Hard>" }
No markdown, no explanation, no code fences.`;

  const userPrompt = `Role: ${role}
Difficulty preference: ${difficulty}
Candidate skills: ${skills || 'not specified'}
Count: ${count}`;

  const response = await client.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    temperature: 0.7,
    max_tokens: 1200,
  });

  const raw = response.choices[0].message.content.trim();
  const clean = raw.replace(/```json|```/g, '').trim();
  return JSON.parse(clean);
}

/**
 * Analyse a resume text and extract skills + score.
 */
async function analyseResume(text) {
  const client = getClient();

  const systemPrompt = `You are a professional resume screener. 
Return ONLY valid JSON: { "score": <0-100>, "confidence": <80-99>, "skills": [{"name":"...","level":<50-95>}] }
Include 6-9 skills. No markdown, no explanation.`;

  const response = await client.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: `Resume text:\n${text.slice(0, 4000)}` },
    ],
    temperature: 0.3,
    max_tokens: 500,
  });

  const raw = response.choices[0].message.content.trim();
  const clean = raw.replace(/```json|```/g, '').trim();
  return JSON.parse(clean);
}

module.exports = { generateInterviewQuestions, analyseResume };
