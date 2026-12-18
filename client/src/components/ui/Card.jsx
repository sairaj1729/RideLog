import { ArrowDownLeft, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { CATEGORY_META, TRIP_STATUS_META, formatPaiseToINR } from '../../lib/formatters.js';

export function Card({ children, className = '', ...props }) {
  return (
    <div
      className={`rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[0_1px_2px_rgba(16,24,40,0.04)] ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function StatCard({ label, value, subtext, icon: Icon, tone = 'default' }) {
  const toneClasses = {
    default: 'bg-[var(--color-surface-muted)] text-[var(--color-primary)]',
    accent: 'bg-[var(--color-accent-soft)] text-[var(--color-accent)]',
    warning: 'bg-[var(--color-warning-soft)] text-[var(--color-warning)]'
  };

  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wider text-[var(--color-text-muted)]">
            {label}
          </p>
          <p className="mt-2 text-2xl sm:text-[28px] font-semibold text-[var(--color-text)] tabular-nums truncate">
            {value}
          </p>
          {subtext && (
            <p className="mt-1 text-xs text-[var(--color-text-muted)]">{subtext}</p>
          )}
        </div>
        {Icon && (
          <div className={`p-2.5 rounded-xl shrink-0 ${toneClasses[tone] || toneClasses.default}`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
    </Card>
  );
}

export function StatusBadge({ status }) {
  const meta = TRIP_STATUS_META[status] || TRIP_STATUS_META.planned;
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${meta.className}`}
    >
      {meta.label}
    </span>
  );
}

export function CategoryBadge({ category }) {
  const meta = CATEGORY_META[category] || CATEGORY_META.other;
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${meta.bgClass}`}
    >
      {meta.label}
    </span>
  );
}

export function BalanceIndicator({ netBalancePaise }) {
  if (netBalancePaise > 0) {
    return (
      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--color-accent-soft)] text-[var(--color-accent)] text-xs font-semibold tabular-nums">
        <ArrowDownLeft className="w-3.5 h-3.5" />
        <span>Gets back {formatPaiseToINR(netBalancePaise)}</span>
      </div>
    );
  }
  if (netBalancePaise < 0) {
    return (
      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--color-warning-soft)] text-[var(--color-warning)] text-xs font-semibold tabular-nums">
        <ArrowUpRight className="w-3.5 h-3.5" />
        <span>Owes {formatPaiseToINR(Math.abs(netBalancePaise))}</span>
      </div>
    );
  }
  return (
    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--color-surface-muted)] text-[var(--color-text-muted)] text-xs font-medium">
      <CheckCircle2 className="w-3.5 h-3.5" />
      <span>Settled</span>
    </div>
  );
}
