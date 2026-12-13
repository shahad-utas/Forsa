export const API = process.env.REACT_APP_API_URL || 'http://localhost:3001';

// Small fetch wrapper: always throws an Error with a message a student can understand.
export async function api(path, { method = 'GET', body } = {}) {
  let res;
  let token = null;
  try { token = localStorage.getItem('forsaToken'); } catch { /* storage unavailable */ }
  try {
    res = await fetch(`${API}${path}`, {
      method,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Cannot reach the server. Start it with "npm start" in the project root folder (port 3001).');
  }
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && path !== '/login' && path !== '/registerUser') {
    // session expired or created before login tokens existed: start a fresh login
    try { localStorage.removeItem('forsaToken'); localStorage.removeItem('forsaUser'); } catch { /* ignore */ }
    window.location.assign('/login');
  }
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}
