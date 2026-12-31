import { ReactNode, useState } from 'react';
import { Link } from 'react-router-dom';
import Art from './Art';
import { API } from './auth';

export const Nav = () => (
  <header><Link to="/"><strong>🛡 PolicyLens</strong></Link>
    <nav className="links"><Link to="/about">About</Link><Link to="/how-it-works">How it works</Link><Link to="/standards">Privacy standards</Link><Link to="/contact">Contact</Link><Link to="/login">Log in</Link></nav></header>
);
const Page = ({ title, art, sub, children }: { title: string; art: Parameters<typeof Art>[0]['kind']; sub: string; children: ReactNode }) => (
  <div className="land"><Nav /><section className="hero banner"><div><h1>{title}</h1><p>{sub}</p></div><Art kind={art} /></section><section>{children}</section><Footer /></div>
);
const Cards = ({ items }: { items: string[][] }) => <div className="stats">{items.map(([t, d]) => <div key={t}><h3>{t}</h3>{d}</div>)}</div>;

export const About = () => (
  <Page title="About PolicyLens" art="shield" sub="Making privacy policies readable for everyone."><Cards items={[
    ['The problem', 'Privacy policies are long and hard to read, so most people accept them unread.'],
    ['Our mission', 'Show the important clauses with evidence in plain language.'],
    ['Our vision', 'People understand what they agree to before they agree.'],
    ['Technology', 'React, FastAPI, a SQL database and a rule-based text analysis engine.'],
    ['Research purpose', 'A Computer Science major project. Scores are screening indicators, not legal findings.']]} /></Page>
);
export const How = () => (
  <Page title="How it works" art="steps" sub="From a link or text to a clear report."><ol className="steps">
    {['Enter a policy link or paste the text.', 'Readable text is extracted from the page.', 'The document is split into clauses.', 'Rules check each clause in five categories.', 'A weighted score from 0 to 100 is calculated.', 'You see evidence, explanations and actions.'].map((s) => <li key={s}>{s}</li>)}
  </ol></Page>
);
export const Standards = () => (
  <Page title="Privacy standards" art="law" sub="The ideas and laws behind our checks.">
    <Cards items={[
      ['India: DPDP Act, 2023', 'Rules were notified in November 2025 and start in phases. Most core duties are scheduled for May 2027.'],
      ['EU: GDPR', 'Applies from 25 May 2018. It can also cover organisations outside the EU in some cases.'],
      ['Data minimisation', 'Collect only what is needed.'], ['Purpose limitation', 'Use data only for stated purposes.'],
      ['Consent and transparency', 'Explain clearly and, where consent is used, make it a real choice.'],
      ['Retention and rights', 'Say how long data is kept and how people can access, correct or erase it.']]} />
    <p>Sources: <a href="https://www.meity.gov.in/documents/act-and-policies/digital-personal-data-protection-rules-2025-gDOxUjMtQWa?pageTitle=Digital-Personal-Data-Protection-Rules-2025">MeitY, DPDP Rules 2025 (India)</a>, <a href="https://eur-lex.europa.eu/eli/reg/2016/679/oj">GDPR, Regulation (EU) 2016/679</a>. Checked December 2026.</p>
    <p>General education only. Not every provision applies to every service, and PolicyLens does not assess legal compliance.</p>
  </Page>
);
export function Reset() {
  const token = location.hash.slice(1);
  const [value, setValue] = useState('');
  const [msg, setMsg] = useState('');
  async function send() {
    try {
      const r = await fetch(`${API}/api/auth/${token ? 'reset' : 'forgot'}-password`, { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(token ? { token, password: value } : { email: value }) });
      if (!r.ok) throw new Error((await r.json()).detail?.toString());
      setMsg(token ? 'Password changed. You can log in now.' : 'If that email is registered, a reset link has been sent.');
    } catch (e) { setMsg((e as Error).message || 'Server is unreachable.'); }
  }
  return (
    <Page title="Reset password" art="lock" sub="Get back into your account.">
      <form className="card" onSubmit={(e) => { e.preventDefault(); send(); }}>
        <input required type={token ? 'password' : 'email'} minLength={token ? 8 : undefined} placeholder={token ? 'New password' : 'Your email'} value={value} onChange={(e) => setValue(e.target.value)} />
        <button>{token ? 'Change password' : 'Send reset link'}</button>{msg && <p role="status">{msg}</p>}
      </form>
    </Page>
  );
}
export function ContactPage() {
  const blank = { name: '', email: '', subject: '', message: '' };
  const [form, setForm] = useState(blank);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  async function send() {
    setBusy(true); setMsg('');
    try {
      const r = await fetch(`${API}/api/contact`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      if (!r.ok) throw new Error();
      setForm(blank); setMsg('Message saved. Thank you.');
    } catch { setMsg('Message not sent. Check the fields and that the server is running.'); }
    setBusy(false);
  }
  return (
    <Page title="Contact and feedback" art="mail" sub="Tell us what worked and what did not.">
      <form className="card" onSubmit={(e) => { e.preventDefault(); send(); }}>
        {(['name', 'email', 'subject'] as const).map((k) => <input key={k} required type={k === 'email' ? 'email' : 'text'} placeholder={k[0].toUpperCase() + k.slice(1)} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />)}
        <textarea required minLength={10} rows={6} placeholder="Message (10 characters or more)" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
        <button disabled={busy}>Send message</button>{msg && <p role="status">{msg}</p>}
      </form>
    </Page>
  );
}

export const Footer = () => (
  <footer className="foot"><div><b>🛡 PolicyLens</b><p>Understand. Analyze. Stay in control.</p></div>
    <div><b>Explore</b><Link to="/about">About</Link><Link to="/how-it-works">How it works</Link><Link to="/standards">Privacy standards</Link></div>
    <div><b>Note</b><p>An educational screening tool, not legal advice.</p></div></footer>
);
