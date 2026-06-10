const Anthropic = require('@anthropic-ai/sdk');
const { withRetry } = require('../utils/retry');

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

async function generateContent(title, niche) {
  const response = await withRetry(() =>
    client.messages.create({
      model: 'claude-opus-4-8',
      max_tokens: 1024,
      thinking: { type: 'adaptive' },
      system: `You are a social media content creator specializing in ${niche} content.
You create engaging, short-form video scripts for Instagram Reels.
Always respond with valid JSON only — no markdown fences, no extra text.`,
      messages: [
        {
          role: 'user',
          content: `Create Instagram Reel content for the topic: "${title}"

Return a JSON object with exactly these fields:
{
  "script": "A 30-60 second spoken script for the video (conversational, engaging, no hashtags)",
  "caption": "An engaging Instagram caption (2-3 sentences max, no hashtags)",
  "hashtags": ["array", "of", "10", "to", "15", "relevant", "hashtags", "without", "the", "hash", "symbol"]
}`,
        },
      ],
    })
  );

  const text = response.content.find(b => b.type === 'text')?.text ?? '';
  const parsed = JSON.parse(text);
  return {
    script: parsed.script,
    caption: parsed.caption,
    hashtags: parsed.hashtags,
  };
}

module.exports = { generateContent };
