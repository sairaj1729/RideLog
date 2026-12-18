import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { Button } from './ui/Button.jsx';

export function NotFoundPage() {
  return (
    <div className="min-h-screen bg-[var(--color-bg)] flex items-center justify-center p-6">
      <div className="text-center max-w-md space-y-4">
        <div className="mx-auto w-14 h-14 rounded-2xl bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-primary)] flex items-center justify-center shadow-sm">
          <Compass className="w-7 h-7" />
        </div>
        <p className="text-xs font-semibold uppercase tracking-widest text-[var(--color-text-muted)]">
          404 — Page not found
        </p>
        <h1 className="text-2xl font-semibold text-[var(--color-text)]">
          Looks like you took a wrong turn
        </h1>
        <p className="text-sm text-[var(--color-text-muted)]">
          The page you are looking for doesn&apos;t exist or has been moved.
        </p>
        <div className="pt-2">
          <Link to="/dashboard">
            <Button>Back to Dashboard</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
