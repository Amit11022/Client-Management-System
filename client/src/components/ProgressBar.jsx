export default function ProgressBar({ value = 0, showLabel = true, size = 'sm' }) {
  const pct = Math.max(0, Math.min(100, Math.round(Number(value) || 0)));
  const color =
    pct === 100
      ? 'bg-emerald-500'
      : pct >= 60
      ? 'bg-indigo-600'
      : pct >= 30
      ? 'bg-sky-500'
      : 'bg-amber-500';
  const height = size === 'md' ? 'h-2.5' : 'h-2';

  return (
    <div className="flex items-center gap-2.5">
      <div className={`w-full overflow-hidden rounded-full bg-slate-100 ${height}`}>
        <div
          className={`${height} rounded-full transition-all duration-300 ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      {showLabel && (
        <span className="w-9 shrink-0 text-right text-xs font-semibold text-slate-700">
          {pct}%
        </span>
      )}
    </div>
  );
}
