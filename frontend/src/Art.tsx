type Kind = 'shield' | 'doc' | 'law' | 'mail' | 'lock' | 'steps';
const icons: Record<Kind, JSX.Element> = {
  shield: <><path d="M100 28 152 48v40c0 36-24 60-52 72-28-12-52-36-52-72V48Z" fill="#fff" /><path d="m76 92 18 18 32-34" fill="none" stroke="#16A879" strokeWidth="11" strokeLinecap="round" /></>,
  doc: <><rect x="52" y="30" width="86" height="120" rx="10" fill="#fff" /><path d="M66 54h56M66 74h56M66 114h36" stroke="#b9c4f3" strokeWidth="8" /><path d="M66 94h56" stroke="#E94F64" strokeWidth="9" /><circle cx="136" cy="112" r="28" fill="#7957E855" stroke="#0B1535" strokeWidth="7" /><path d="m156 133 22 24" stroke="#0B1535" strokeWidth="10" strokeLinecap="round" /></>,
  law: <g stroke="#fff" strokeWidth="7" fill="none" strokeLinecap="round"><path d="M100 36v110M66 152h68M48 58h104" /><path d="m48 58-24 46h48Zm104 0-24 46h48Z" fill="#ffffff44" /></g>,
  mail: <><rect x="36" y="48" width="128" height="88" rx="12" fill="#fff" /><path d="m40 56 60 46 60-46" fill="none" stroke="#345BDB" strokeWidth="8" /></>,
  lock: <><path d="M72 88V64a28 28 0 0 1 56 0v24" fill="none" stroke="#fff" strokeWidth="13" /><rect x="54" y="84" width="92" height="74" rx="14" fill="#fff" /><circle cx="100" cy="116" r="10" fill="#0B1535" /><path d="M100 120v18" stroke="#0B1535" strokeWidth="8" /></>,
  steps: <>{[0, 1, 2].map((i) => <rect key={i} x={30 + i * 52} y={112 - i * 32} width="40" height={42 + i * 32} rx="8" fill="#fff" opacity={0.6 + i * 0.2} />)}<path d="m38 86 98-54m-22-4 24 3-9 22" fill="none" stroke="#16A879" strokeWidth="8" /></>,
};
export default function Art({ kind }: { kind: Kind }) {
  return (
    <svg className="art" viewBox="0 0 200 190" aria-hidden="true">
      <circle cx="100" cy="95" r="90" fill="#ffffff14" /><circle cx="100" cy="95" r="70" fill="#ffffff14" />
      <circle cx="24" cy="40" r="6" fill="#F0A43A" /><circle cx="178" cy="60" r="9" fill="#16A879" /><circle cx="160" cy="170" r="5" fill="#E94F64" />
      {icons[kind]}
    </svg>
  );
}
