import { Link } from 'react-router-dom';
import { Calendar, MapPin, Users, ArrowRight } from 'lucide-react';
import { Card, StatusBadge } from '../../components/ui/Card.jsx';
import { formatDateRange, formatPaiseToINR } from '../../lib/formatters.js';

export function TripCard({ trip }) {
  return (
    <Card className="p-5 flex flex-col justify-between hover:border-[var(--color-primary)]/40 transition-colors">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-base font-semibold text-[var(--color-text)] truncate">
              {trip.title}
            </h3>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-[var(--color-text-muted)] truncate">
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{trip.destination}</span>
            </p>
          </div>
          <StatusBadge status={trip.status} />
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[var(--color-text-muted)]">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5" />
            {formatDateRange(trip.startDate, trip.endDate)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5" />
            {trip.participants?.length || 0}{' '}
            {(trip.participants?.length || 0) === 1 ? 'traveler' : 'travelers'}
          </span>
        </div>
      </div>

      <div className="mt-5 pt-4 border-t border-[var(--color-border)] flex items-center justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-wider text-[var(--color-text-muted)]">
            Total spend
          </p>
          <p className="text-base font-semibold text-[var(--color-text)] tabular-nums">
            {formatPaiseToINR(trip.totalSpendPaise || 0)}
          </p>
        </div>
        <Link
          to={`/trips/${trip.id}`}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[var(--color-primary)] bg-[var(--color-surface-muted)] hover:bg-[var(--color-primary)] hover:text-white transition-colors"
        >
          View trip
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </Card>
  );
}
