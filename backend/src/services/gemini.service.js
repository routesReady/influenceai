import axios from 'axios';

// Groq API — completely free, ultra-fast, uses Llama 4 Scout with vision
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_MODEL   = 'meta-llama/llama-4-scout-17b-16e-instruct';

async function imageUrlToBase64(url) {
  const response = await axios.get(url, { responseType: 'arraybuffer', timeout: 15000 });
  const base64   = Buffer.from(response.data).toString('base64');
  const mimeType = response.headers['content-type']?.split(';')[0] || 'image/jpeg';
  return { base64, mimeType };
}

export async function analyzeImageWithGemini(imageUrl, socialAccounts = []) {
  const hasSocial = socialAccounts.length > 0;

  const socialContext = hasSocial
    ? `The user has linked these social media accounts:\n${socialAccounts.map(a =>
        `- ${a.platform}: @${a.username}, ${a.followers.toLocaleString()} followers, ${a.engagementRate}% engagement, best times: ${a.bestPostingTimes?.map(t => `${t.day} ${t.time}`).join(', ') || 'unknown'}, timezone: ${a.audienceTimezone}`
      ).join('\n')}\nUse this data for PERSONALIZED posting time recommendations.`
    : 'No social accounts linked. Give general best-practice posting time recommendations.';

  const prompt = `You are an expert social media strategist. Analyze this image carefully and respond ONLY with a valid JSON object — no markdown, no backticks, no extra text before or after.

${socialContext}

Return EXACTLY this JSON structure (fill in real values based on the actual image):
{
  "description": "2-3 sentence description of what you see in the image",
  "scene": "main scene type (e.g. travel, food, lifestyle, nature, urban)",
  "mood": "overall mood/vibe (e.g. joyful, serene, energetic, mysterious)",
  "dominantColors": ["#hex1", "#hex2", "#hex3"],
  "detectedObjects": ["object1", "object2", "object3", "object4"],
  "viralScore": 85,
  "viralReason": "one sentence explaining the viral potential of this specific image",
  "captions": [
    { "text": "engaging caption with relevant emojis", "viralScore": 92, "tone": "inspirational", "tag": "Most Viral" },
    { "text": "second caption with relevant emojis", "viralScore": 85, "tone": "playful", "tag": "Trending" },
    { "text": "third caption with relevant emojis", "viralScore": 78, "tone": "storytelling", "tag": "Engaging" }
  ],
  "hashtags": [
    { "tag": "#RelevantHashtag1", "estimatedPosts": "1.2M", "relevance": "high" },
    { "tag": "#RelevantHashtag2", "estimatedPosts": "890K", "relevance": "high" },
    { "tag": "#RelevantHashtag3", "estimatedPosts": "650K", "relevance": "high" },
    { "tag": "#RelevantHashtag4", "estimatedPosts": "420K", "relevance": "medium" },
    { "tag": "#RelevantHashtag5", "estimatedPosts": "300K", "relevance": "medium" },
    { "tag": "#RelevantHashtag6", "estimatedPosts": "180K", "relevance": "medium" },
    { "tag": "#RelevantHashtag7", "estimatedPosts": "150K", "relevance": "low" },
    { "tag": "#RelevantHashtag8", "estimatedPosts": "120K", "relevance": "low" }
  ],
  "postingTimes": [
    { "platform": "Instagram", "icon": "📸", "time": "6:00 PM – 8:00 PM", "quality": "Best", "reason": "${hasSocial ? 'Based on your profile analytics' : 'Peak engagement window'}" },
    { "platform": "Twitter/X", "icon": "🐦", "time": "9:00 AM – 11:00 AM", "quality": "Good", "reason": "${hasSocial ? 'Based on your audience activity' : 'High morning activity'}" },
    { "platform": "Facebook",  "icon": "📘", "time": "1:00 PM – 3:00 PM",  "quality": "Fair", "reason": "Midday browsing spike" },
    { "platform": "LinkedIn",  "icon": "💼", "time": "8:00 AM – 10:00 AM", "quality": "Good", "reason": "Professional hours" },
    { "platform": "TikTok",    "icon": "🎵", "time": "7:00 PM – 9:00 PM",  "quality": "Best", "reason": "Evening prime time" },
    { "platform": "Pinterest", "icon": "📌", "time": "8:00 PM – 11:00 PM", "quality": "Good", "reason": "Evening discovery" }
  ],
  "platformPerformance": {
    "instagram": "Excellent",
    "twitter": "Good",
    "facebook": "Fair",
    "linkedin": "Good",
    "tiktok": "Excellent",
    "pinterest": "Good"
  },
  "contentTips": [
    "specific tip 1 based on the image",
    "specific tip 2 based on the image",
    "specific tip 3 based on the image"
  ],
  "estimatedReach": "2.4M",
  "socialOptimized": "${hasSocial ? 'true — personalized based on your linked account analytics' : 'false — link social accounts for personalized recommendations'}"
}

IMPORTANT: Make ALL captions, hashtags, and tips specific to what you actually see in this image. Do NOT use generic placeholders.`;

  // Convert image to base64 and send as data URL (Groq supports image_url with base64)
  const { base64, mimeType } = await imageUrlToBase64(imageUrl);
  const dataUrl = `data:${mimeType};base64,${base64}`;

  const response = await axios.post(
    GROQ_API_URL,
    {
      model: GROQ_MODEL,
      messages: [
        {
          role: 'user',
          content: [
            { type: 'image_url', image_url: { url: dataUrl } },
            { type: 'text', text: prompt },
          ],
        },
      ],
      max_tokens: 2048,
      temperature: 0.7,
      response_format: { type: 'json_object' },
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        'Content-Type': 'application/json',
      },
      timeout: 60000,
    }
  );

  const text  = response.data.choices[0].message.content.trim();
  const clean = text.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/\s*```$/i, '').trim();

  try {
    return JSON.parse(clean);
  } catch (e) {
    console.error('❌ Failed to parse Groq response as JSON:', clean.slice(0, 300));
    throw new Error('AI returned invalid JSON. Please try again.');
  }
}
