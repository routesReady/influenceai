import axios from 'axios';

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_MODEL   = 'meta-llama/llama-4-scout-17b-16e-instruct';

async function groq(systemPrompt, userPrompt, json = true) {
  const messages = [
    { role: 'system', content: systemPrompt },
    { role: 'user',   content: userPrompt   },
  ];
  const body = {
    model: GROQ_MODEL, messages, max_tokens: 2048, temperature: 0.8,
    ...(json ? { response_format: { type: 'json_object' } } : {}),
  };
  const res = await axios.post(GROQ_API_URL, body, {
    headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY}`, 'Content-Type': 'application/json' },
    timeout: 60000,
  });
  const text = res.data.choices[0].message.content.trim();
  if (!json) return text;
  const clean = text.replace(/^```json\s*/i,'').replace(/^```\s*/i,'').replace(/\s*```$/i,'').trim();
  return JSON.parse(clean);
}

// POST /api/ai-tools/repurpose
export const repurposeContent = async (req, res, next) => {
  try {
    const { content, platform, niche } = req.body;
    if (!content) return res.status(400).json({ success:false, message:'Content is required' });
    const result = await groq(
      'You are a social media content strategist. Respond ONLY with valid JSON.',
      `Repurpose this content into 6 different social media posts for different platforms. Content: "${content}". Niche: "${niche||'general'}". Target platform style: ${platform||'all'}.
Return JSON: { "posts": [ { "platform": "Instagram", "post": "full post text with emojis", "hook": "opening line", "cta": "call to action", "hashtags": ["#tag1","#tag2","#tag3"], "tip": "why this works" }, ... ] }
Create posts for: Instagram, Twitter/X (under 280 chars), LinkedIn (professional), TikTok caption, Facebook, Pinterest. Make each genuinely different in tone.`
    );
    res.json({ success:true, data: result });
  } catch(e) { next(e); }
};

// POST /api/ai-tools/comment-reply
export const generateCommentReplies = async (req, res, next) => {
  try {
    const { comment, context, tone } = req.body;
    if (!comment) return res.status(400).json({ success:false, message:'Comment is required' });
    const result = await groq(
      'You are a social media engagement expert. Respond ONLY with valid JSON.',
      `Generate 4 reply options for this comment: "${comment}". Account context: "${context||'lifestyle content creator'}". Preferred tone: "${tone||'friendly'}".
Return JSON: { "replies": [ { "text": "reply text", "tone": "witty|professional|empathetic|playful", "emoji": "🎯", "why": "why this reply works" }, ... ] }`
    );
    res.json({ success:true, data: result });
  } catch(e) { next(e); }
};

// POST /api/ai-tools/hooks
export const generateHooks = async (req, res, next) => {
  try {
    const { topic, platform, goal } = req.body;
    if (!topic) return res.status(400).json({ success:false, message:'Topic is required' });
    const result = await groq(
      'You are a viral content copywriter. Respond ONLY with valid JSON.',
      `Generate 8 powerful opening hooks for content about: "${topic}". Platform: "${platform||'Instagram'}". Goal: "${goal||'engagement'}".
Return JSON: { "hooks": [ { "text": "the hook text", "trigger": "curiosity|fomo|controversy|value|story|shock|question|challenge", "strength": 92, "explanation": "why this works psychologically" }, ... ] }
Use different psychological triggers for each hook.`
    );
    res.json({ success:true, data: result });
  } catch(e) { next(e); }
};

// POST /api/ai-tools/persona
export const buildPersona = async (req, res, next) => {
  try {
    const { niche, audience, goals, platforms } = req.body;
    if (!niche) return res.status(400).json({ success:false, message:'Niche is required' });
    const result = await groq(
      'You are a brand strategist. Respond ONLY with valid JSON.',
      `Build a detailed ideal follower persona for: niche="${niche}", target audience="${audience||'general'}", creator goals="${goals||'grow following'}", platforms="${platforms||'Instagram'}".
Return JSON: { "persona": { "name": "persona name", "age": "25-34", "occupation": "...", "location": "...", "interests": ["..."], "painPoints": ["..."], "goals": ["..."], "contentThey Love": ["..."], "bestTimeOnline": "...", "platforms": ["..."], "buyingBehavior": "...", "influencers they follow": ["..."] }, "contentStrategy": { "themes": ["..."], "formats": ["..."], "postingFrequency": "...", "tone": "...", "doThis": ["..."], "avoidThis": ["..."] }, "topicIdeas": ["topic1","topic2","topic3","topic4","topic5"] }`
    );
    res.json({ success:true, data: result });
  } catch(e) { next(e); }
};

// POST /api/ai-tools/video-title
export const generateVideoTitles = async (req, res, next) => {
  try {
    const { topic, platform, keywords } = req.body;
    if (!topic) return res.status(400).json({ success:false, message:'Topic is required' });
    const result = await groq(
      'You are a YouTube/TikTok SEO and viral content expert. Respond ONLY with valid JSON.',
      `Generate 8 viral video titles/thumbnails for: "${topic}". Platform: "${platform||'YouTube'}". Keywords: "${keywords||''}".
Return JSON: { "titles": [ { "title": "the title", "thumbnail_text": "short text for thumbnail overlay", "ctr_score": 88, "style": "how-to|list|story|controversy|challenge|transformation|reaction", "why": "why this gets clicks" }, ... ] }`
    );
    res.json({ success:true, data: result });
  } catch(e) { next(e); }
};

// POST /api/ai-tools/competitor
export const analyzeCompetitor = async (req, res, next) => {
  try {
    const { handle, niche, observations } = req.body;
    if (!handle) return res.status(400).json({ success:false, message:'Handle is required' });
    const result = await groq(
      'You are a competitive intelligence analyst for social media. Respond ONLY with valid JSON.',
      `Analyze a competitor account @${handle} in the "${niche||'lifestyle'}" niche. User observations: "${observations||'none provided'}".
Return JSON: { "contentPatterns": ["pattern1",...], "postingStrategy": "...", "engagementTactics": ["..."], "topContentTypes": ["..."], "weaknesses": ["gap they are missing",...], "opportunities": ["how you can beat them",...], "copyThis": ["safe to replicate",...], "avoid": ["what not to do",...], "uniqueAngle": "how to differentiate from this competitor" }`
    );
    res.json({ success:true, data: result });
  } catch(e) { next(e); }
};

// POST /api/ai-tools/engagement
export const calculateEngagement = async (req, res, next) => {
  try {
    const { followers, likes, comments, shares, saves, platform } = req.body;
    const f = Number(followers)||1, l = Number(likes)||0, c = Number(comments)||0, s = Number(shares)||0, sv = Number(saves)||0;
    const rate = ((l + c*2 + s*3 + sv*3) / f * 100).toFixed(2);
    const result = await groq(
      'You are a social media analytics expert. Respond ONLY with valid JSON.',
      `A creator on ${platform||'Instagram'} has: ${f.toLocaleString()} followers, ${l} likes, ${c} comments, ${s} shares, ${sv} saves. Their engagement rate is ${rate}%.
Return JSON: { "rate": "${rate}%", "rating": "Poor|Below Average|Average|Good|Excellent|Viral", "benchmarks": { "poor": "below X%", "average": "X%", "good": "X%", "excellent": "X%" }, "analysis": "2-3 sentence analysis", "improvements": ["tip1","tip2","tip3"], "strongestMetric": "likes|comments|shares|saves", "weakestMetric": "...", "estimatedReach": "Xk-Yk" }`
    );
    res.json({ success:true, data: { ...result, rate, followers:f, likes:l, comments:c, shares:s, saves:sv } });
  } catch(e) { next(e); }
};

// POST /api/ai-tools/trends
export const getTrends = async (req, res, next) => {
  try {
    const { niche, platform } = req.body;
    const result = await groq(
      'You are a social media trend analyst. Respond ONLY with valid JSON.',
      `Generate current trending content ideas for niche: "${niche||'general'}" on platform: "${platform||'Instagram'}".
Return JSON: { "trends": [ { "trend": "trend name", "description": "what it is", "viralPotential": 92, "difficulty": "Easy|Medium|Hard", "contentIdeas": ["idea1","idea2"], "hashtags": ["#tag1","#tag2"], "bestFor": "Reels|Stories|Posts|Videos" }, ... 6 trends ], "hotHashtags": ["#tag",...8 tags], "contentFormats": ["format getting most reach right now",...3], "tip": "one key insight for this niche right now" }`
    );
    res.json({ success:true, data: result });
  } catch(e) { next(e); }
};

// POST /api/ai-tools/calendar
export const generateCalendar = async (req, res, next) => {
  try {
    const { niche, platforms, postsPerWeek, goals } = req.body;
    const result = await groq(
      'You are a content strategist. Respond ONLY with valid JSON.',
      `Create a 1-week content calendar for: niche="${niche||'lifestyle'}", platforms="${platforms||'Instagram'}", postsPerWeek=${postsPerWeek||5}, goals="${goals||'grow following'}".
Return JSON: { "week": [ { "day": "Monday", "posts": [ { "time": "9:00 AM", "platform": "Instagram", "type": "Reel|Post|Story|Carousel", "topic": "post idea", "caption_hook": "opening line", "hashtags": ["#tag1","#tag2","#tag3"], "note": "extra tip" } ] }, ... all 7 days ], "strategy": "overall week strategy in 2 sentences", "pillarContent": ["content pillar 1","content pillar 2","content pillar 3"] }`
    );
    res.json({ success:true, data: result });
  } catch(e) { next(e); }
};
