type F = { category: string; score: number; clause: string };
export default function DocView({ all, findings }: { all?: string[]; findings: F[] }) {
  if (!all?.length) return null;
  return (
    <details className="card" open><summary><b>Highlighted document</b></summary>
      <small>Red: high. Orange: medium. Green: lower. Plain text: no rule matched, which does not prove it is safe.</small>
      <div className="docview">{all.map((c, i) => {
        const top = findings.filter((f) => f.clause === c).sort((a, b) => b.score - a.score)[0];
        if (!top) return <span key={i}>{c} </span>;
        const tone = top.score >= 65 ? 'h' : top.score >= 35 ? 'm' : 'l';
        return <span key={i}><mark className={tone} title={`${top.category}: ${top.score}`}>{c}</mark> </span>;
      })}</div>
    </details>
  );
}
