export const tamil: Record<string, [string, string]> = {
  'Data sharing': ['உங்கள் தரவு பிற நிறுவனங்களுக்குச் செல்லக்கூடும்.', 'தரவுப் பகிர்வு மற்றும் விளம்பர அமைப்புகளைச் சரிபார்க்கவும்.'],
  'Tracking': ['உங்கள் இருப்பிடம் அல்லது செயல்பாடு கண்காணிக்கப்படலாம்.', 'இருப்பிட அனுமதி மற்றும் குக்கீ தேர்வுகளைச் சரிபார்க்கவும்.'],
  'Retention': ['உங்கள் தரவு எவ்வளவு காலம் வைக்கப்படும் என்பது பற்றியது.', 'கணக்கை நீக்கும் வசதி உள்ளதா எனப் பார்க்கவும்.'],
  'Terms changes': ['விதிமுறைகள் பின்னர் மாறக்கூடும்.', 'மாற்றங்கள் எப்படி அறிவிக்கப்படும் எனப் பார்க்கவும்.'],
  'Arbitration and liability': ['தகராறு ஏற்பட்டால் உங்கள் வாய்ப்புகள் குறைவாக இருக்கலாம்.', 'தகராறுப் பகுதியைப் படித்து, விலகும் வாய்ப்பு உள்ளதா எனப் பார்க்கவும்.'],
};

export function Changes({ before, after }: { before?: string[]; after?: string[] }) {
  if (!before || !after) return <p>Analyze both versions again to see clause changes.</p>;
  const added = after.filter((c) => !before.includes(c));
  const removed = before.filter((c) => !after.includes(c));
  return (
    <div>
      <h3>Changes from policy 1 to policy 2</h3>
      <p>{added.length} added, {removed.length} removed. An edited sentence appears in both lists.</p>
      {added.map((c, i) => <p key={'a' + i} className="added">+ {c}</p>)}
      {removed.map((c, i) => <p key={'r' + i} className="removed">- {c}</p>)}
    </div>
  );
}
