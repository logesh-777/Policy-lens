// Demo login: works without any server. Opens sample data only, never real user records.
export const DEMO = { email: 'demo@policylens.app', password: 'Demo@1234' };
export type Session = { name: string; demo: boolean; token?: string };
const KEY = 'pl_session';
export const API = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000';

export function getSession(): Session | null {
  try { return JSON.parse(localStorage.getItem(KEY) ?? 'null'); } catch { return null; }
}
export function saveSession(s: Session | null) {
  try { s ? localStorage.setItem(KEY, JSON.stringify(s)) : localStorage.removeItem(KEY); } catch { /* storage blocked */ }
}
export async function login(email: string, password: string, name?: string): Promise<Session> {
  if (email.trim().toLowerCase() === DEMO.email && password === DEMO.password)
    return { name: 'Demo User', demo: true };
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 8000);
  let res: Response;
  try {
    res = await fetch(`${API}/api/auth/${name === undefined ? 'login' : 'register'}`, { method: 'POST', signal: ctl.signal,
      headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password, name }) });
  } catch {
    throw new Error('Server is unreachable. Use the demo login to view the dashboard.');
  } finally { clearTimeout(timer); }
  if (!res.ok) throw new Error(res.status === 401 ? 'Wrong email or password.' : res.status === 409 ? 'Email already registered.' : res.status === 422 ? 'Use a valid email and 8+ character password.' : 'Server problem. Use the demo login for now.');
  const data = await res.json();
  return { name: data.user?.name ?? email, demo: false, token: data.access_token };
}
