import { useState } from 'react';
import { tamil } from './extras';

type F = { category: string; score: number; clause: string; match: string; why: string; action: string };
const level = (s: number) => (s >= 65 ? 'High' : s >= 35 ? 'Medium' : s > 0 ? 'Lower' : 'Not flagged');
const colors: Record<string, string> = { High: '#E94F64', Medium: '#F0A43A', Lower: '#16A879', 'Not flagged': '#c9cfe3' };

function Mark({ text, match }: { text: string; match: string }) {
  const i = match ? text.indexOf(match) : -1;
  return i < 0 ? <>{text}</> : <>{text.slice(0, i)}<mark>{match}</mark>{text.slice(i + match.length)}</>;
}

export default function Explorer({ findings, all }: { findings: F[]; all?: string[] }) {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const [risk, setRisk] = useState('');
  const [ta, setTa] = useState(false);
  const [asc, setAsc] = useState(false);
  const flagged = new Set(findings.map((f) => f.clause));
  const rows: F[] = [...findings, ...(all ?? []).filter((c) => !flagged.has(c)).map((c) => ({ category: 'General', score: 0, clause: c, match: '', why: 'No risk rule matched. This does not prove the clause is safe.', action: '' }))];
  const shown = rows.filter((r) => r.clause.toLowerCase().includes(q.toLowerCase()) && (!cat || r.category === cat) && (!risk || level(r.score) === risk))
    .sort((a, b) => (asc ? a.score - b.score : b.score - a.score));
  return (
    <>
      <div className="card filters">
        <input placeholder="Search clauses" value={q} onChange={(e) => setQ(e.target.value)} />
        <select aria-label="Category" value={cat} onChange={(e) => setCat(e.target.value)}><option value="">All categories</option>{[...new Set(rows.map((r) => r.category))].map((c) => <option key={c}>{c}</option>)}</select>
        <select aria-label="Risk level" value={risk} onChange={(e) => setRisk(e.target.value)}><option value="">All risk levels</option>{Object.keys(colors).map((c) => <option key={c}>{c}</option>)}</select>
        <button className="ghost" onClick={() => setAsc(!asc)}>{asc ? 'Lowest first' : 'Highest first'}</button>
        <button className="ghost" onClick={() => setTa(!ta)}>{ta ? 'English' : 'தமிழ்'}</button>
      </div>
      <p>{shown.length} results</p>
      {shown.map((r, i) => (
        <details key={r.category + r.clause + i} className="card" style={{ borderLeft: `5px solid ${colors[level(r.score)]}` }}>
          <summary>{r.category}, {level(r.score)}: {r.clause.slice(0, 70)}…</summary>
          <blockquote><Mark text={r.clause} match={r.match} /></blockquote><p>{(ta && tamil[r.category]?.[0]) || r.why}</p>{r.action && <p><b>{ta ? 'செய்ய வேண்டியது:' : 'Do this:'}</b> {(ta && tamil[r.category]?.[1]) || r.action}</p>}
        </details>
      ))}
    </>
  );
}
