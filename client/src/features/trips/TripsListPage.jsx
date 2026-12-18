import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Compass, Plus, Search } from 'lucide-react';
import { AppShell } from '../../components/ui/AppShell.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { EmptyState, ErrorState, TripCardSkeleton } from '../../components/ui/States.jsx';
import { TripCard } from './TripCard.jsx';
import { tripApi } from './tripApi.js';
import { getApiErrorMessage } from '../../lib/api.js';

export function TripsListPage() {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const fetchTrips = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await tripApi.listTrips({
        status: statusFilter,
        search: search.trim(),
        limit: 50
      });
      setTrips(data.trips || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load trips.'));
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchTrips();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchTrips]);

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-[30px] font-semibold text-[var(--color-text)]">
              My Trips
            </h1>
            <p className="mt-1 text-sm text-[var(--color-text-muted)]">
              All road trips you own or participate in, sorted by newest start date.
            </p>
          </div>
          <Link to="/trips/new">
            <Button>
              <Plus className="w-4 h-4" />
              Create trip
            </Button>
          </Link>
        </div>

        {/* Search and Status Filter */}
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[var(--color-text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              aria-label="Search trips"
              placeholder="Search by title or destination..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] pl-10 pr-3.5 py-2 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)]/70 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)]"
            />
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
            {[
              { value: '', label: 'All' },
              { value: 'planned', label: 'Planned' },
              { value: 'ongoing', label: 'Ongoing' },
              { value: 'completed', label: 'Completed' }
            ].map((opt) => (
              <button
                key={opt.value || 'all'}
                type="button"
                onClick={() => setStatusFilter(opt.value)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                  statusFilter === opt.value
                    ? 'bg-[var(--color-primary)] text-white border-[var(--color-primary)]'
                    : 'bg-[var(--color-surface)] text-[var(--color-text-muted)] border-[var(--color-border)] hover:text-[var(--color-text)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <TripCardSkeleton />
            <TripCardSkeleton />
            <TripCardSkeleton />
          </div>
        ) : error ? (
          <ErrorState message={error} onRetry={fetchTrips} />
        ) : trips.length === 0 ? (
          search || statusFilter ? (
            <EmptyState
              icon={Search}
              title="No trips match your filters"
              description="Try clearing your search query or switching the status filter."
              action={
                <Button
                  variant="secondary"
                  onClick={() => {
                    setSearch('');
                    setStatusFilter('');
                  }}
                >
                  Reset filters
                </Button>
              }
            />
          ) : (
            <EmptyState
              icon={Compass}
              title="No trips yet"
              description="Create your first group trip to track stops, expenses, and settlements."
              action={
                <Link to="/trips/new">
                  <Button>
                    <Plus className="w-4 h-4" />
                    Plan a trip
                  </Button>
                </Link>
              }
            />
          )
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {trips.map((trip) => (
              <TripCard key={trip.id} trip={trip} />
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
