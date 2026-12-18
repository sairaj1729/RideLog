import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Compass, IndianRupee, Map, Plus, Search } from 'lucide-react';
import { AppShell } from '../../components/ui/AppShell.jsx';
import { StatCard } from '../../components/ui/Card.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { EmptyState, ErrorState, TripCardSkeleton } from '../../components/ui/States.jsx';
import { TripCard } from '../trips/TripCard.jsx';
import { tripApi } from '../trips/tripApi.js';
import { formatPaiseToINR } from '../../lib/formatters.js';
import { getApiErrorMessage } from '../../lib/api.js';

export function DashboardPage() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await tripApi.getDashboardSummary();
      setSummary(data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load dashboard.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const filteredTrips = useMemo(() => {
    const trips = summary?.recentTrips || [];
    const q = search.trim().toLowerCase();
    return trips.filter((t) => {
      if (statusFilter && t.status !== statusFilter) return false;
      if (q) {
        return (
          t.title.toLowerCase().includes(q) ||
          t.destination.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [summary, search, statusFilter]);

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-[30px] font-semibold text-[var(--color-text)]">
              Your trips
            </h1>
            <p className="mt-1 text-sm text-[var(--color-text-muted)]">
              Track group road trips, shared expenses, and fair settlements.
            </p>
          </div>
          <Link to="/trips/new">
            <Button>
              <Plus className="w-4 h-4" />
              Plan a trip
            </Button>
          </Link>
        </div>

        {/* Summary Cards */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <TripCardSkeleton />
            <TripCardSkeleton />
            <TripCardSkeleton />
          </div>
        ) : error ? (
          <ErrorState message={error} onRetry={loadDashboard} />
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <StatCard
                label="Planned & Ongoing"
                value={summary?.activeTrips ?? 0}
                subtext={`${summary?.plannedTrips ?? 0} planned · ${summary?.ongoingTrips ?? 0} ongoing`}
                icon={Map}
                tone="default"
              />
              <StatCard
                label="Completed Trips"
                value={summary?.completedTrips ?? 0}
                subtext={`${summary?.totalTrips ?? 0} total trips`}
                icon={CheckCircle2}
                tone="accent"
              />
              <StatCard
                label="Total Tracked Spend"
                value={formatPaiseToINR(summary?.totalSpendPaise ?? 0)}
                subtext="Across all your trips"
                icon={IndianRupee}
                tone="warning"
              />
            </div>

            {/* Search & Filter */}
            {(summary?.recentTrips?.length || 0) > 0 && (
              <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-[var(--color-text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    aria-label="Search trips"
                    placeholder="Search by trip title or destination..."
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
            )}

            {/* Recent Trips */}
            {(summary?.recentTrips?.length || 0) === 0 ? (
              <EmptyState
                icon={Compass}
                title="Your next trip starts here"
                description="Create a road trip, add your travel companions, and start splitting expenses effortlessly."
                action={
                  <Link to="/trips/new">
                    <Button>
                      <Plus className="w-4 h-4" />
                      Plan your first trip
                    </Button>
                  </Link>
                }
              />
            ) : filteredTrips.length === 0 ? (
              <EmptyState
                icon={Search}
                title="No matching trips"
                description="Try adjusting your search or status filter."
                action={
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setSearch('');
                      setStatusFilter('');
                    }}
                  >
                    Clear filters
                  </Button>
                }
              />
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-[var(--color-text)]">
                    Recent trips
                  </h2>
                  <Link
                    to="/trips"
                    className="text-sm font-medium text-[var(--color-primary)] hover:underline"
                  >
                    View all trips
                  </Link>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredTrips.map((trip) => (
                    <TripCard key={trip.id} trip={trip} />
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </AppShell>
  );
}
