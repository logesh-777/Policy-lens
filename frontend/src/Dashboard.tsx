import { motion, MotionConfig } from 'framer-motion';
import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Count, Tip, exportCsv } from './fx';
import { Changes } from './extras';
import Art from './Art';
import DocView from './DocView';
import Explorer from './Explorer';
import Charts from './Charts';
import { samples } from './samples';
import { API, getSession, saveSession } from './auth';

type Finding = { category: string; score: number; clause: string; match: string; why: string; action: string };
type Report = { id: number; name: string; score: number; clauses: number; categories: Record<string, number>; findings: Finding[]; done?: string[]; all?: string[]; summary?: string };
const color = (s: number) => (s >= 65 ? '#E94F64' : s >= 35 ? '#F0A43A' : '#16A879');

export default function Dashboard() {
  const go = useNavigate();
  const [user, setUser] = useState(getSession);
  const [list, setList] = useState<Report[]>(() => (getSession()?.demo ? [['FreshCart (fictional)', 72], ['NoteNest (fictional)', 21]].map(([name, score], i) => ({
    id: -i - 1, name: String(name), score: Number(score), clauses: 0, findings: [], categories: { 'Data sharing': Number(score), Tracking: Number(score) } })) : []));
  const [open, setOpen] = useState<Report | null>(null);
  const [tab, setTab] = useState<'Dashboard' | 'Analyze' | 'Compare' | 'Checklist' | 'Profile'>('Dashboard');
  const [name, setName] = useState('');
  const [text, setText] = useState('');
  const [link, setLink] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(!!user && !user.demo);
  useEffect(() => { if (!msg) return; const t = setTimeout(() => setMsg(''), 5000); return () => clearTimeout(t); }, [msg]);

  async function call(path: string, body?: object, method?: string) {
    const res = await fetch(API + path, { method: method ?? (body ? 'POST' : 'GET'), body: body && JSON.stringify(body),
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${user?.token}` } })
      .catch(() => { throw new Error('Server is unreachable.'); });
    if (res.status === 401) { saveSession(null); go('/login'); }
    if (!res.ok) throw new Error((await res.json().catch(() => null))?.detail?.toString() || 'Request failed.');
    return res.json();
  }
  useEffect(() => { if (user && !user.demo) call('/api/analysis/history').then(setList).catch((e) => setMsg(e.message)).finally(() => setLoading(false)); }, []);
  if (!user) return <Navigate to="/login" />;

  async function run() {
    setBusy(true); setMsg('');
    try {
      const r: Report = link ? await call('/api/analysis/url', { name, url: link }) : await call('/api/analysis/text', { name, text });
      setList((l) => [r, ...l]); setOpen(r); setTab('Dashboard');
    } catch (e) { setMsg((e as Error).message); }
    setBusy(false);
  }
  const [pick, setPick] = useState<number[]>([0, 0]);
  async function pdf(r: Report) {
    try {
      const res = await fetch(`${API}/api/analysis/${r.id}/report`, { headers: { Authorization: `Bearer ${user?.token}` } });
      if (!res.ok) throw new Error();
      const a = document.createElement('a'); a.href = URL.createObjectURL(await res.blob()); a.download = `policylens-${r.id}.pdf`; a.click();
    } catch { setMsg('Could not download the report.'); }
  }
  async function remove(r: Report) {
    if (!window.confirm(`Delete ${r.name}?`)) return;
    try {
      const res = await fetch(`${API}/api/analysis/${r.id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${user?.token}` } });
      if (!res.ok) throw new Error();
      setList((l) => l.filter((x) => x.id !== r.id)); setOpen(null);
    } catch { setMsg('Could not delete the report.'); }
  }
  const [query, setQuery] = useState('');
  const [prof, setProf] = useState({ name: user?.name ?? '', old_password: '', new_password: '' });
  async function toggle(r: Report, action: string) {
    const done = r.done?.includes(action) ? r.done.filter((a) => a !== action) : [...(r.done ?? []), action];
    const apply = (d?: string[]) => setList((l) => l.map((x) => (x.id === r.id ? { ...x, done: d } : x)));
    apply(done);
    try { await call(`/api/analysis/${r.id}/checklist`, { done }, 'PUT'); }
    catch (e) { apply(r.done); setMsg((e as Error).message); }
  }
  async function saveProfile() {
    try {
      const r = await call('/api/users/me', prof, 'PUT');
      saveSession({ ...user!, name: r.name }); setUser({ ...user!, name: r.name }); setProf({ name: r.name, old_password: '', new_password: '' }); setMsg('Profile saved.');
    } catch (e) { setMsg((e as Error).message); }
  }
  async function upload(file?: File) {
    if (!file) return;
    setBusy(true);
    try {
      const body = new FormData(); body.append('file', file);
      const res = await fetch(`${API}/api/extract/pdf`, { method: 'POST', body, headers: { Authorization: `Bearer ${user?.token}` } });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail);
      setText(data.text); setLink(''); setName((n) => n || file.name.replace(/\.pdf$/i, '').slice(0, 120));
    } catch (e) { setMsg((e as Error).message || 'Upload failed.'); }
    setBusy(false);
  }
  async function summarise(r: Report) {
    setBusy(true); setMsg('');
    try {
      const { summary } = await call(`/api/analysis/${r.id}/summary`, undefined, 'POST');
      setOpen({ ...r, summary }); setList((l) => l.map((x) => (x.id === r.id ? { ...x, summary } : x)));
    } catch (e) { setMsg((e as Error).message); }
    setBusy(false);
  }
  const avg = list.length ? Math.round(list.reduce((a, b) => a + b.score, 0) / list.length) : 0;

  return (
    <div className="shell">
      <nav>
        <strong>🛡 PolicyLens</strong>
        {(['Dashboard', 'Analyze', 'Compare', 'Checklist', 'Profile'] as const).map((t) => <button key={t} className={t === tab ? 'on' : ''} onClick={() => { setTab(t); setOpen(null); setMsg(''); }}>{t}</button>)}
        <button onClick={() => { saveSession(null); go('/'); }}>Log out</button>
      </nav>
      <main>
        <div className="hero banner"><div><h1>Hello, {user.name}</h1><p>Read less. Know more.</p></div><Art kind={tab === 'Analyze' ? 'doc' : tab === 'Profile' ? 'lock' : 'shield'} /></div>
        {user.demo && <p className="note">Offline demo: analysis needs the server and a registered account.</p>}
        {msg && <p className="toast" role="alert">{msg}</p>}
        {loading && <div aria-label="Loading"><div className="skeleton" /><div className="skeleton" /></div>}
        <MotionConfig reducedMotion="user"><motion.div key={tab + (open?.id ?? '')} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        {tab === 'Analyze' ? (
          <div className="card">
            <h2>Analyze a policy</h2>
            {busy && <div className="scan" role="status"><span>Working on your document…</span></div>}
            <div className="filters">{samples.map(([n, t]) => <button key={n} className="ghost" onClick={() => { setName(n); setText(t); setLink(''); }}>Try {n}</button>)}</div>
            <input placeholder="Service name" value={name} onChange={(e) => setName(e.target.value)} />
            <input type="url" placeholder="Policy link (or leave empty and paste text)" value={link} onChange={(e) => setLink(e.target.value)} />
            <label>Or upload a PDF<input type="file" accept="application/pdf" disabled={busy || user.demo} onChange={(e) => { upload(e.target.files?.[0]); e.target.value = ''; }} /></label>
            <textarea rows={12} placeholder="Paste the privacy policy or terms text" value={text} onChange={(e) => setText(e.target.value)} />
            <small>{text.length} characters</small>
            <button disabled={busy || user.demo || !name || (!link && text.length < 50)} onClick={run}>{busy ? 'Analyzing…' : 'Analyze policy'}</button>
          </div>
        ) : tab === 'Compare' ? (
          <div className="card">
            <h2>Compare two policies</h2>
            {[0, 1].map((n) => <select key={n} value={pick[n]} onChange={(e) => setPick(pick.map((v, i) => (i === n ? +e.target.value : v)))}>
              <option value={0}>Choose policy {n + 1}</option>{list.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>)}
            <div className="stats">{pick.map((id, n) => { const r = list.find((x) => x.id === id); return r && (
              <div key={n}><h3>{r.name}</h3><b style={{ color: color(r.score) }}>{r.score}</b>
                {Object.entries(r.categories).map(([k, v]) => <p key={k}>{k}: {v}</p>)}</div>); })}</div>
            {pick[0] > 0 && pick[1] > 0 && <Changes before={list.find((x) => x.id === pick[0])?.all} after={list.find((x) => x.id === pick[1])?.all} />}
            <small>Differences in text length and completeness affect this comparison.</small>
          </div>
        ) : tab === 'Checklist' ? (
          <>{!list.length && <p>Analyze a policy to get your checklist.</p>}
            {list.map((r) => { const acts = [...new Set(r.findings.map((f) => f.action))]; const n = acts.filter((a) => r.done?.includes(a)).length; return (
              <div key={r.id} className="card"><h3>{r.name}: {n} of {acts.length} done</h3><progress value={n} max={acts.length || 1} />
                {acts.map((a) => <label key={a} className="row"><input type="checkbox" checked={!!r.done?.includes(a)} onChange={() => toggle(r, a)} />{a}</label>)}</div>); })}</>
        ) : tab === 'Profile' ? (
          <div className="card"><h2>Your profile</h2>
            {(['name', 'old_password', 'new_password'] as const).map((k) => <label key={k}>{{ name: 'Name', old_password: 'Current password', new_password: 'New password (optional)' }[k]}
              <input type={k === 'name' ? 'text' : 'password'} value={prof[k]} onChange={(e) => setProf({ ...prof, [k]: e.target.value })} /></label>)}
            <button disabled={user.demo || !prof.name} onClick={saveProfile}>Save changes</button>
            <button className="ghost" disabled={user.demo} onClick={async () => {
              if (!window.confirm('Delete your account and all reports? This cannot be undone.')) return;
              try { await call('/api/users/me', undefined, 'DELETE'); saveSession(null); go('/'); } catch (e) { setMsg((e as Error).message); }
            }}>Delete account</button></div>
        ) : open ? (
          <>
            <div className="card top">
              <div className="ring" style={{ background: `conic-gradient(${color(open.score)} ${open.score}%, #e6e9f5 0)` }}><b><Count n={open.score} /></b></div>
              <div><h2>{open.name}</h2><p>{open.clauses} clauses checked. This score is a screening indicator, not a legal verdict.</p><button onClick={() => pdf(open)}>Download PDF</button> <button className="ghost" onClick={() => remove(open)}>Delete</button></div>
            </div>
            <div className="card">{Object.entries(open.categories).map(([k, v]) => <div key={k} className="bar"><span>{k}: {v}</span><i style={{ width: `${v}%`, background: color(v) }} /></div>)}</div>
            <div className="card"><h2>Grok AI summary</h2>
              {open.summary ? <p>{open.summary}</p> : <button disabled={busy || user.demo} onClick={() => summarise(open)}>{busy ? 'Asking Grok…' : 'Explain with Grok'}</button>}
              <small>The flagged clauses are sent to xAI. AI text can be wrong, so check the original clauses. The score does not use AI.</small></div>
            <DocView all={open.all} findings={open.findings} />
            <h2>Clause explorer</h2>
            <Explorer key={open.id} findings={open.findings} all={open.all} />
          </>
        ) : (
          <>
            <div className="stats">
              <div><b><Count n={list.length} /></b>Total analyses</div><div><b><Count n={avg} /></b>Average risk score</div>
              <div><b><Count n={list.filter((x) => x.score >= 65).length} /></b>High-risk policies</div>
            </div>
            <Tip />
            <Charts list={list} />
            {list.length > 0 && <button className="ghost" onClick={() => exportCsv(list)}>Export history (CSV)</button>}
            <h2>History</h2>
            <input placeholder="Search by service name" value={query} onChange={(e) => setQuery(e.target.value)} />
            {!list.length && <div className="card empty"><p>No analyses yet.</p><button onClick={() => setTab('Analyze')}>Check your first policy</button></div>}
            {list.filter((r) => r.name.toLowerCase().includes(query.toLowerCase())).map((r) => <button key={r.id} className="item" onClick={() => setOpen(r)}><span>{r.name}</span><b style={{ color: color(r.score) }}>{r.score}/100</b></button>)}
          </>
        )}
        </motion.div></MotionConfig>
      </main>
    </div>
  );
}
