const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

async function req(method, endpoint, data = null, isForm = false) {
  const token   = localStorage.getItem('token');
  const headers = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;
  if (!isForm) headers['Content-Type'] = 'application/json';

  const res  = await fetch(`${BASE}${endpoint}`, {
    method, headers,
    body: data ? (isForm ? data : JSON.stringify(data)) : undefined,
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Request failed');
  return json;
}

export const authAPI = {
  register: d => req('POST', '/auth/register', d),
  login:    d => req('POST', '/auth/login', d),
  getMe:    () => req('GET',  '/auth/me'),
  update:   d => req('PATCH', '/auth/update', d),
};

export const imageAPI = {
  upload: (file) => {
    const fd = new FormData(); fd.append('image', file);
    return req('POST', '/images/upload', fd, true);
  },
  getAll:     (p=1,l=10) => req('GET', `/images?page=${p}&limit=${l}`),
  getOne:     id  => req('GET',    `/images/${id}`),
  delete:     id  => req('DELETE', `/images/${id}`),
  toggleSave: (id,title) => req('PATCH', `/images/${id}/save`, { title }),
};

export const analysisAPI = {
  analyze:   id  => req('POST', `/analysis/${id}`),
  get:       id  => req('GET',  `/analysis/${id}`),
  regen:     id  => req('POST', `/analysis/${id}/regenerate-captions`),
};

export const socialAPI = {
  getAccounts:  ()         => req('GET',    '/social/accounts'),
  connect:      data       => req('POST',   '/social/connect', data),
  disconnect:   platform   => req('DELETE', `/social/disconnect/${platform}`),
  post:         (imageId, data) => req('POST', `/social/post/${imageId}`, data),
};

export const analyticsAPI = {
  overview: () => req('GET', '/analytics/overview'),
};

// ── New AI Tools API (all call Groq on backend) ──
export const aiToolsAPI = {
  repurpose:      d => req('POST', '/ai-tools/repurpose', d),
  commentReply:   d => req('POST', '/ai-tools/comment-reply', d),
  hookGenerator:  d => req('POST', '/ai-tools/hooks', d),
  persona:        d => req('POST', '/ai-tools/persona', d),
  videoTitle:     d => req('POST', '/ai-tools/video-title', d),
  competitorSpy:  d => req('POST', '/ai-tools/competitor', d),
  engagementCalc: d => req('POST', '/ai-tools/engagement', d),
  trendAlert:     d => req('POST', '/ai-tools/trends', d),
  contentCalendar:d => req('POST', '/ai-tools/calendar', d),
};
