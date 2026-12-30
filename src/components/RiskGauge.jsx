export default function RiskGauge({ score, grade }) {
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, score));
  const offset = circumference - (clamped / 100) * circumference;

  let stroke = '#10b981';
  let textColor = 'text-emerald-700';
  let bgTint = 'bg-emerald-50';
  if (clamped >= 70) {
    stroke = '#dc2626';
    textColor = 'text-rose-700';
    bgTint = 'bg-rose-50';
  } else if (clamped >= 48) {
    stroke = '#ea580c';
    textColor = 'text-orange-700';
    bgTint = 'bg-orange-50';
  } else if (clamped >= 28) {
    stroke = '#d97706';
    textColor = 'text-amber-700';
    bgTint = 'bg-amber-50';
  }

  return (
    <div className={`relative flex h-36 w-36 shrink-0 items-center justify-center rounded-2xl ${bgTint}`}>
      <svg className="h-32 w-32 -rotate-90" viewBox="0 0 140 140">
        <circle
          cx="70"
          cy="70"
          r={radius}
          fill="none"
          stroke="rgba(15,23,42,0.08)"
          strokeWidth="12"
        />
        <circle
          cx="70"
          cy="70"
          r={radius}
          fill="none"
          stroke={stroke}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.7s cubic-bezier(0.22, 1, 0.36, 1)' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`text-3xl font-extrabold leading-none tracking-tight ${textColor}`}>
          {clamped}
        </span>
        <span className="mt-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
          Risk / 100
        </span>
        <span className={`mt-1 rounded-full bg-white px-2 py-0.5 text-[10px] font-extrabold shadow-xs ${textColor}`}>
          Grade {grade}
        </span>
      </div>
    </div>
  );
}
