const STATUS_STYLES = {
  Active: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  Graduated: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20',
  Inactive: 'bg-slate-100 text-slate-700 ring-slate-500/20',
  Suspended: 'bg-rose-50 text-rose-700 ring-rose-600/20',
};

const DOT_STYLES = {
  Active: 'bg-emerald-500',
  Graduated: 'bg-indigo-500',
  Inactive: 'bg-slate-400',
  Suspended: 'bg-rose-500',
};

export function StatusBadge({ status }) {
  const pillStyle = STATUS_STYLES[status] || STATUS_STYLES.Inactive;
  const dotStyle = DOT_STYLES[status] || DOT_STYLES.Inactive;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${pillStyle}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dotStyle}`} />
      {status}
    </span>
  );
}
