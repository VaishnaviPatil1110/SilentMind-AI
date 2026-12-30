const rawBase = import.meta.env.VITE_API_URL || "https://onrender.com";
const BASE = rawBase.endsWith("/api") ? rawBase : `${rawBase.replace(/\/$/, "")}/api`;

const TOKEN_KEY = "silentmind-token";

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (t) => (t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY));

async function request(path, { method = "GET", body } = {}) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { "Content-Type": "application/json", ...(getToken() && { Authorization: `Bearer ${getToken()}` }) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && getToken()) { setToken(null); window.location.reload(); }
  if (!res.ok) throw new Error(data.message || "Request failed");
  return data;
}

export const api = {
  register: (b) => request("/auth/register", { method: "POST", body: b }),
  login: (b) => request("/auth/login", { method: "POST", body: b }),
  me: () => request("/auth/me"),
  saveMood: (b) => request("/moods", { method: "POST", body: b }),
  analytics: () => request("/moods/analytics"),
  latestMood: () => request("/moods/latest"),
  analyzeText: (text) => request("/journal/analyze", { method: "POST", body: { text } }),
  saveJournal: (content) => request("/journal", { method: "POST", body: { content } }),
  journals: () => request("/journal"),
  deleteJournal: (id) => request(`/journal/${id}`, { method: "DELETE" }),
  points: () => request("/points"),
  earn: (activity) => request("/points", { method: "POST", body: { activity } }),
  recommendations: () => request("/recommendations"),
  chatHistory: () => request("/chat"),
  chatSend: (message) => request("/chat", { method: "POST", body: { message } }),
  professionals: () => request("/support/professionals"),
  contacts: () => request("/support/contacts"),
  addContact: (b) => request("/support/contacts", { method: "POST", body: b }),
  deleteContact: (id) => request(`/support/contacts/${id}`, { method: "DELETE" }),
  musicRecommend: (mood) => request(`/music/recommend${mood ? `?mood=${encodeURIComponent(mood)}` : ""}`),
  musicSave: (b) => request("/music/sessions", { method: "POST", body: b }),
  musicFeeling: (id, feeling) => request(`/music/sessions/${id}/feeling`, { method: "POST", body: { feeling } }),
  musicHistory: () => request("/music/history"),
  musicClear: () => request("/music/history", { method: "DELETE" }),
  adminStats: () => request("/admin/stats"),
  adminUsers: () => request("/admin/users"),
  adminUpdateUser: (id, b) => request(`/admin/users/${id}`, { method: "PATCH", body: b }),
  adminDeleteUser: (id) => request(`/admin/users/${id}`, { method: "DELETE" }),
  exerciseSave: (b) => request("/exercises", { method: "POST", body: b }),
  adminHistory: (q = "") => request(`/admin/history${q}`),
  adminReports: (days = 30) => request(`/admin/reports?days=${days}`),
  adminReport: (id, days = 30) => request(`/admin/reports/${id}?days=${days}`),
  chatClear: () => request("/chat", { method: "DELETE" }),
};
