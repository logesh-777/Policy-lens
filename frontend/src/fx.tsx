import { animate, motion, MotionConfig } from 'framer-motion';
import { ReactNode, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

export function Count({ n }: { n: number }) {
  const [v, setV] = useState(0);
  useEffect(() => { const a = animate(0, n, { duration: 0.9, onUpdate: (x) => setV(Math.round(x)) }); return () => a.stop(); }, [n]);
  return <>{v}</>;
}

export function Shell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const [dark, setDark] = useState(() => { try { return localStorage.getItem('pl_theme') === 'dark'; } catch { return false; } });
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    try { localStorage.setItem('pl_theme', dark ? 'dark' : 'light'); } catch { /* storage blocked */ }
  }, [dark]);
  return (
    <MotionConfig reducedMotion="user">
      <motion.div key={pathname} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>{children}</motion.div>
      <button className="theme" onClick={() => setDark(!dark)} aria-label="Toggle dark mode">{dark ? '☀️' : '🌙'}</button>
    </MotionConfig>
  );
}

const tips = ['Turn off location access for apps that do not need it.', 'Use a different password for every service.',
  'Check ad personalisation settings after signing up.', 'Delete accounts you no longer use.', 'Read the data retention section before sharing documents.'];
export const Tip = () => <div className="card tip"><b>Privacy tip of the day</b>{tips[new Date().getDate() % tips.length]}</div>;

export function exportCsv(list: { name: string; score: number; categories: Record<string, number> }[]) {
  // quote every cell and neutralise spreadsheet formulas
  const cell = (v: string | number) => `"${String(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
  const rows = [['Name', 'Score', ...Object.keys(list[0].categories)], ...list.map((r) => [r.name, r.score, ...Object.values(r.categories)])];
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([rows.map((r) => r.map(cell).join(',')).join('\n')], { type: 'text/csv' }));
  a.download = 'policylens-history.csv'; a.click();
}
