import { Link } from 'react-router-dom';
import Art from './Art';
import { Footer, Nav } from './Pages';
const cats = [['Data sharing', 'Who else receives your information'], ['Tracking', 'Location, cookies and device identifiers'],
  ['Retention', 'How long data is kept and how to delete it'], ['Terms changes', 'Whether rules can change after you agree'],
  ['Arbitration', 'Limits on taking a dispute to court']];
export default function Landing() {
  return (
    <div className="land">
      <Nav />
      <section className="lhero">
        <div><h1>Read less. Know more.</h1><p>Understand privacy policies and terms before you agree.</p>
          <Link className="cta" to="/login">Start free analysis</Link> <a href="#how">See how it works</a></div>
        <svg viewBox="0 0 320 260" role="img" aria-label="A document being checked with a magnifying glass">
          <rect x="50" y="20" width="180" height="220" rx="16" fill="#fff" />
          {[60, 90, 150, 180, 210].map((y) => <rect key={y} x="75" y={y} width="120" height="10" rx="5" fill="#c9d2f5" />)}
          <rect x="75" y="120" width="130" height="14" rx="7" fill="#E94F64" />
          <circle cx="220" cy="150" r="55" fill="#7957E833" stroke="#0B1535" strokeWidth="10" />
          <path d="m260 190 40 45" stroke="#0B1535" strokeWidth="16" strokeLinecap="round" />
        </svg>
      </section>
      <section className="stats facts">{[["5", "risk categories"], ["0–100", "explainable score"], ["PDF", "upload and report"], ["தமிழ்", "explanations"]].map(([a, b]) => <div key={b}><b>{a}</b>{b}</div>)}</section>
      <section id="how"><h2>How it works</h2>
        <ol><li>Paste a policy link or its text.</li><li>PolicyLens splits it into clauses and checks each one.</li><li>You get a risk score, evidence and actions.</li></ol></section>
      <section><h2>Five things we check</h2><div className="stats">{cats.map(([t, d]) => <div key={t}><h3>{t}</h3>{d}</div>)}</div></section>
      <section><h2>Sample finding (fictional)</h2>
        <div className="card sample"><span className="pill">High risk: Data sharing</span><blockquote>We <mark>sell your personal data</mark> to advertising partners.</blockquote><p>Your data may go to other organisations. Review data sharing and ad settings.</p></div></section>
      <section className="hero banner"><div><h2>Know before you agree</h2><p>Check your first policy in a minute.</p><Link className="cta" to="/login">Get started</Link></div><Art kind="doc" /></section>
      <section><h2>Common questions</h2>
        <details><summary>Is this legal advice?</summary><p>No. It is an educational screening tool.</p></details>
        <details><summary>What if a link cannot be read?</summary><p>Copy the policy text and paste it instead.</p></details></section>
      <Footer />
    </div>
  );
}
