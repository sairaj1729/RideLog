import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Button } from './Button.jsx';
import { Card } from './Card.jsx';

export function Skeleton({ className = '' }) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-[var(--color-surface-muted)] ${className}`}
      aria-hidden="true"
    />
  );
}

export function TripCardSkeleton() {
  return (
    <Card className="p-5 space-y-4">
      <div className="flex items-start justify-between">
        <div className="space-y-2 flex-1">
          <Skeleton className="h-5 w-2/3" />
          <Skeleton className="h-4 w-1/2" />
        </div>
        <Skeleton className="h-5 w-16 rounded-full" />
      </div>
      <Skeleton className="h-4 w-3/4" />
      <div className="pt-3 border-t border-[var(--color-border)] flex justify-between">
        <Skeleton className="h-5 w-24" />
        <Skeleton className="h-8 w-20" />
      </div>
    </Card>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <Card className="p-8 sm:p-12 text-center">
      {Icon && (
        <div className="mx-auto w-12 h-12 rounded-2xl bg-[var(--color-surface-muted)] text-[var(--color-primary)] flex items-center justify-center mb-4">
          <Icon className="w-6 h-6" />
        </div>
      )}
      <h3 className="text-base font-semibold text-[var(--color-text)]">{title}</h3>
      {description && (
        <p className="mt-1.5 text-sm text-[var(--color-text-muted)] max-w-md mx-auto">
          {description}
        </p>
      )}
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </Card>
  );
}

export function ErrorState({ title = 'Unable to load data', message, onRetry }) {
  return (
    <Card className="p-8 text-center border-[var(--color-danger)]/30 bg-[var(--color-danger-soft)]/40">
      <div className="mx-auto w-11 h-11 rounded-2xl bg-[var(--color-danger-soft)] text-[var(--color-danger)] flex items-center justify-center mb-3">
        <AlertTriangle className="w-5 h-5" />
      </div>
      <h3 className="text-base font-semibold text-[var(--color-text)]">{title}</h3>
      <p className="mt-1 text-sm text-[var(--color-text-muted)] max-w-md mx-auto">
        {message || 'An unexpected error occurred while fetching data.'}
      </p>
      {onRetry && (
        <div className="mt-5 flex justify-center">
          <Button variant="secondary" onClick={onRetry}>
            <RefreshCw className="w-4 h-4" />
            Try again
          </Button>
        </div>
      )}
    </Card>
  );
}
