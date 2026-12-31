type R = { score: number; categories: Record<string, number> };
export default function Charts({ list }: { list: R[] }) {
  if (!list.length) return null;
  const n = list.length;
  const high = (list.filter((r) => r.score >= 65).length / n) * 100;
  const mid = (list.filter((r) => r.score >= 35 && r.score < 65).length / n) * 100;
  return (
    <div className="charts">
      <div className="card"><h3>Risk distribution</h3>
        <div className="donut" role="img" aria-label={`${Math.round(high)}% high, ${Math.round(mid)}% medium`} style={{ background: `conic-gradient(#E94F64 0 ${high}%, #F0A43A 0 ${high + mid}%, #16A879 0)` }} />
        <small>Red: high. Orange: medium. Green: lower.</small></div>
      <div className="card"><h3>Average by category</h3>
        {Object.keys(list[0].categories).map((k) => { const v = Math.round(list.reduce((a, r) => a + r.categories[k], 0) / n); return (
          <div key={k} className="bar"><span>{k}: {v}</span><i style={{ width: `${v}%`, background: 'linear-gradient(90deg,#345BDB,#7957E8)' }} /></div>); })}</div>
    </div>
  );
}
