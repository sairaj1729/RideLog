import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Calendar,
  ChevronRight,
  IndianRupee,
  MapPin,
  Pencil,
  Plus,
  Receipt,
  Trash2,
  Users
} from 'lucide-react';
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import { AppShell } from '../../components/ui/AppShell.jsx';
import {
  BalanceIndicator,
  Card,
  CategoryBadge,
  StatCard,
  StatusBadge
} from '../../components/ui/Card.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { ConfirmDialog } from '../../components/ui/Modal.jsx';
import { EmptyState, ErrorState, Skeleton } from '../../components/ui/States.jsx';
import { useToast } from '../../components/ui/Toast.jsx';
import { useAuth } from '../auth/AuthContext.jsx';
import { tripApi } from './tripApi.js';
import { expenseApi } from '../expenses/expenseApi.js';
import { stopApi } from '../itinerary/stopApi.js';
import { EditTripModal } from './EditTripModal.jsx';
import { ParticipantsModal } from './ParticipantsModal.jsx';
import { ExpenseModal } from '../expenses/ExpenseModal.jsx';
import { ItineraryTab } from '../itinerary/ItineraryTab.jsx';
import { SettlementsTab } from '../settlements/SettlementsTab.jsx';
import {
  CATEGORY_META,
  formatDate,
  formatDateRange,
  formatPaiseToINR
} from '../../lib/formatters.js';
import { getApiErrorMessage } from '../../lib/api.js';

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'expenses', label: 'Expenses' },
  { id: 'itinerary', label: 'Itinerary' },
  { id: 'settlements', label: 'Settlements' }
];

export function TripDetailPage() {
  const { tripId } = useParams();
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [trip, setTrip] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState(null);
  const [settlements, setSettlements] = useState(null);
  const [stops, setStops] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('overview');

  // Modals
  const [editTripOpen, setEditTripOpen] = useState(false);
  const [deleteTripOpen, setDeleteTripOpen] = useState(false);
  const [participantsOpen, setParticipantsOpen] = useState(false);
  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [deletingExpense, setDeletingExpense] = useState(null);
  const [mutating, setMutating] = useState(false);

  // Expense filters
  const [categoryFilter, setCategoryFilter] = useState('');
  const [payerFilter, setPayerFilter] = useState('');

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [tripData, expensesData, summaryData, settlementsData, stopsData] =
        await Promise.all([
          tripApi.getTrip(tripId),
          expenseApi.listExpenses(tripId),
          expenseApi.getSummary(tripId),
          expenseApi.getSettlements(tripId),
          stopApi.listStops(tripId)
        ]);
      setTrip(tripData);
      setExpenses(expensesData);
      setSummary(summaryData);
      setSettlements(settlementsData);
      setStops(stopsData);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load trip details.'));
    } finally {
      setLoading(false);
    }
  }, [tripId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const refreshFinancials = useCallback(async () => {
    try {
      const [expensesData, summaryData, settlementsData, tripData] = await Promise.all([
        expenseApi.listExpenses(tripId),
        expenseApi.getSummary(tripId),
        expenseApi.getSettlements(tripId),
        tripApi.getTrip(tripId)
      ]);
      setExpenses(expensesData);
      setSummary(summaryData);
      setSettlements(settlementsData);
      setTrip(tripData);
    } catch (err) {
      showToast(getApiErrorMessage(err), 'error');
    }
  }, [tripId, showToast]);

  const refreshStops = useCallback(async () => {
    try {
      const stopsData = await stopApi.listStops(tripId);
      setStops(stopsData);
    } catch (err) {
      showToast(getApiErrorMessage(err), 'error');
    }
  }, [tripId, showToast]);

  const isOwner = Boolean(trip && user && trip.owner === user.id);

  const handleDeleteTrip = async () => {
    setMutating(true);
    try {
      await tripApi.deleteTrip(trip.id);
      showToast('Trip deleted.');
      navigate('/trips', { replace: true });
    } catch (err) {
      showToast(getApiErrorMessage(err), 'error');
    } finally {
      setMutating(false);
    }
  };

  const handleDeleteExpense = async () => {
    if (!deletingExpense) return;
    setMutating(true);
    try {
      await expenseApi.deleteExpense(trip.id, deletingExpense.id);
      showToast('Expense deleted.');
      setDeletingExpense(null);
      await refreshFinancials();
    } catch (err) {
      showToast(getApiErrorMessage(err), 'error');
    } finally {
      setMutating(false);
    }
  };

  const filteredExpenses = useMemo(() => {
    return expenses.filter((e) => {
      if (categoryFilter && e.category !== categoryFilter) return false;
      if (payerFilter && e.paidBy !== payerFilter) return false;
      return true;
    });
  }, [expenses, categoryFilter, payerFilter]);

  const chartData = useMemo(() => {
    return (summary?.categoryTotals || []).map((c) => ({
      category: CATEGORY_META[c.category]?.label || c.category,
      rawCategory: c.category,
      amountRupees: Number((c.amountPaise / 100).toFixed(2)),
      amountPaise: c.amountPaise,
      color: CATEGORY_META[c.category]?.color || '#183B56'
    }));
  }, [summary]);

  const avgSharePaise = useMemo(() => {
    if (!summary || !summary.participantCount) return 0;
    return Math.floor(summary.totalSpendPaise / summary.participantCount);
  }, [summary]);

  return (
    <AppShell>
      {loading ? (
        <div className="space-y-6">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-28 w-full rounded-2xl" />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Skeleton className="h-28 rounded-2xl" />
            <Skeleton className="h-28 rounded-2xl" />
            <Skeleton className="h-28 rounded-2xl" />
          </div>
        </div>
      ) : error ? (
        <ErrorState title="Could not load trip" message={error} onRetry={loadAll} />
      ) : trip ? (
        <div className="space-y-6">
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-[var(--color-text-muted)]">
            <Link to="/trips" className="hover:text-[var(--color-text)]">
              My Trips
            </Link>
            <ChevronRight className="w-4 h-4" />
            <span className="font-medium text-[var(--color-text)] truncate">{trip.title}</span>
          </nav>

          {/* Trip Header */}
          <Card className="p-5 sm:p-6">
            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-2xl sm:text-[28px] font-semibold text-[var(--color-text)]">
                    {trip.title}
                  </h1>
                  <StatusBadge status={trip.status} />
                </div>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-[var(--color-text-muted)]">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-4 h-4" />
                    {trip.destination}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-4 h-4" />
                    {formatDateRange(trip.startDate, trip.endDate)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setParticipantsOpen(true)}
                    className="inline-flex items-center gap-1.5 text-[var(--color-primary)] font-medium hover:underline cursor-pointer"
                  >
                    <Users className="w-4 h-4" />
                    {trip.participants.length}{' '}
                    {trip.participants.length === 1 ? 'participant' : 'participants'}
                  </button>
                </div>

                {trip.description && (
                  <p className="text-sm text-[var(--color-text-muted)] pt-1 max-w-2xl">
                    {trip.description}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <Button
                  size="sm"
                  variant="accent"
                  onClick={() => {
                    setEditingExpense(null);
                    setExpenseModalOpen(true);
                  }}
                >
                  <Plus className="w-4 h-4" />
                  Add expense
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setParticipantsOpen(true)}
                >
                  <Users className="w-4 h-4" />
                  Participants
                </Button>
                {isOwner && (
                  <>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => setEditTripOpen(true)}
                    >
                      <Pencil className="w-4 h-4" />
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setDeleteTripOpen(true)}
                      className="text-[var(--color-danger)] hover:bg-[var(--color-danger-soft)]"
                    >
                      <Trash2 className="w-4 h-4" />
                      Delete
                    </Button>
                  </>
                )}
              </div>
            </div>
          </Card>

          {/* Tabs */}
          <div
            role="tablist"
            aria-label="Trip sections"
            className="flex items-center gap-1 border-b border-[var(--color-border)] overflow-x-auto"
          >
            {TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'border-[var(--color-primary)] text-[var(--color-primary)]'
                      : 'border-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text)]'
                  }`}
                >
                  {tab.label}
                  {tab.id === 'expenses' && ` (${expenses.length})`}
                  {tab.id === 'itinerary' && ` (${stops.length})`}
                </button>
              );
            })}
          </div>

          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <StatCard
                  label="Total Spend"
                  value={formatPaiseToINR(summary?.totalSpendPaise || 0)}
                  subtext={`${expenses.length} recorded ${expenses.length === 1 ? 'expense' : 'expenses'}`}
                  icon={IndianRupee}
                  tone="default"
                />
                <StatCard
                  label="Participants"
                  value={summary?.participantCount || 0}
                  subtext="Shared trip travelers"
                  icon={Users}
                  tone="accent"
                />
                <StatCard
                  label="Average Per Person"
                  value={formatPaiseToINR(avgSharePaise)}
                  subtext="Total spend ÷ participants"
                  icon={Receipt}
                  tone="warning"
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Category Chart */}
                <Card className="p-5 sm:p-6">
                  <h2 className="text-base font-semibold text-[var(--color-text)] mb-4">
                    Spend by category
                  </h2>
                  {chartData.length === 0 ? (
                    <p className="text-sm text-[var(--color-text-muted)] py-8 text-center">
                      No expenses recorded yet.
                    </p>
                  ) : (
                    <div className="space-y-4">
                      <div className="h-56 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                            <XAxis dataKey="category" tick={{ fontSize: 12 }} />
                            <YAxis tick={{ fontSize: 12 }} />
                            <Tooltip
                              formatter={(value) => [`₹${Number(value).toLocaleString('en-IN')}`, 'Spend']}
                            />
                            <Bar dataKey="amountRupees" radius={[6, 6, 0, 0]}>
                              {chartData.map((entry) => (
                                <Cell key={entry.rawCategory} fill={entry.color} />
                              ))}
                            </Bar>
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                      <ul className="space-y-2 pt-2 border-t border-[var(--color-border)]">
                        {chartData.map((c) => (
                          <li key={c.rawCategory} className="flex items-center justify-between text-sm">
                            <CategoryBadge category={c.rawCategory} />
                            <span className="font-semibold tabular-nums text-[var(--color-text)]">
                              {formatPaiseToINR(c.amountPaise)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </Card>

                {/* Participant Balances */}
                <Card className="p-5 sm:p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-base font-semibold text-[var(--color-text)]">
                      Participant balances
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('settlements')}
                      className="text-xs font-semibold text-[var(--color-primary)] hover:underline cursor-pointer"
                    >
                      View settlements
                    </button>
                  </div>
                  <div className="divide-y divide-[var(--color-border)]">
                    {(summary?.participants || []).map((p) => (
                      <div
                        key={p.participantId}
                        className="py-3 flex flex-wrap items-center justify-between gap-2"
                      >
                        <div>
                          <p className="text-sm font-medium text-[var(--color-text)]">{p.name}</p>
                          <p className="text-xs text-[var(--color-text-muted)] tabular-nums">
                            Paid {formatPaiseToINR(p.paidPaise)} · Share {formatPaiseToINR(p.sharePaise)}
                          </p>
                        </div>
                        <BalanceIndicator netBalancePaise={p.netBalancePaise} />
                      </div>
                    ))}
                  </div>
                </Card>
              </div>

              {/* Recent Expenses */}
              <Card className="p-5 sm:p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-base font-semibold text-[var(--color-text)]">
                    Recent expenses
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('expenses')}
                    className="text-xs font-semibold text-[var(--color-primary)] hover:underline cursor-pointer"
                  >
                    View all expenses
                  </button>
                </div>
                {expenses.length === 0 ? (
                  <p className="text-sm text-[var(--color-text-muted)] py-4 text-center">
                    No expenses recorded yet.
                  </p>
                ) : (
                  <div className="divide-y divide-[var(--color-border)]">
                    {expenses.slice(0, 5).map((exp) => (
                      <div
                        key={exp.id}
                        className="py-3 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-[var(--color-text)] truncate">
                              {exp.title}
                            </span>
                            <CategoryBadge category={exp.category} />
                          </div>
                          <p className="text-xs text-[var(--color-text-muted)]">
                            Paid by {exp.paidByName} · {formatDate(exp.expenseDate)}
                          </p>
                        </div>
                        <span className="text-sm font-semibold tabular-nums text-[var(--color-text)] shrink-0">
                          {formatPaiseToINR(exp.amountPaise)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </div>
          )}

          {/* EXPENSES TAB */}
          {activeTab === 'expenses' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label="Filter by category"
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-sm text-[var(--color-text)]"
                  >
                    <option value="">All categories</option>
                    {Object.entries(CATEGORY_META).map(([key, meta]) => (
                      <option key={key} value={key}>
                        {meta.label}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label="Filter by payer"
                    value={payerFilter}
                    onChange={(e) => setPayerFilter(e.target.value)}
                    className="rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-sm text-[var(--color-text)]"
                  >
                    <option value="">All payers</option>
                    {trip.participants.map((p) => (
                      <option key={p.id} value={p.id}>
                        Paid by {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <Button
                  size="sm"
                  onClick={() => {
                    setEditingExpense(null);
                    setExpenseModalOpen(true);
                  }}
                >
                  <Plus className="w-4 h-4" />
                  Add expense
                </Button>
              </div>

              {filteredExpenses.length === 0 ? (
                <EmptyState
                  icon={Receipt}
                  title={expenses.length === 0 ? 'No expenses recorded' : 'No matching expenses'}
                  description={
                    expenses.length === 0
                      ? 'Add your first trip expense to start tracking shares and balances.'
                      : 'Try clearing the category or payer filters.'
                  }
                  action={
                    expenses.length === 0 ? (
                      <Button
                        size="sm"
                        onClick={() => {
                          setEditingExpense(null);
                          setExpenseModalOpen(true);
                        }}
                      >
                        <Plus className="w-4 h-4" />
                        Add first expense
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          setCategoryFilter('');
                          setPayerFilter('');
                        }}
                      >
                        Reset filters
                      </Button>
                    )
                  }
                />
              ) : (
                <div className="space-y-2.5">
                  {filteredExpenses.map((exp) => {
                    const canModify = isOwner || exp.createdBy === user?.id;
                    return (
                      <Card
                        key={exp.id}
                        className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-sm font-semibold text-[var(--color-text)]">
                              {exp.title}
                            </h3>
                            <CategoryBadge category={exp.category} />
                          </div>
                          <p className="text-xs text-[var(--color-text-muted)]">
                            Paid by <strong className="text-[var(--color-text)]">{exp.paidByName}</strong> ·{' '}
                            Split among {exp.splitAmongNames.length}{' '}
                            ({exp.splitAmongNames.join(', ')}) · {formatDate(exp.expenseDate)}
                          </p>
                          {exp.notes && (
                            <p className="text-xs text-[var(--color-text-muted)] italic">
                              {exp.notes}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                          <span className="text-base font-semibold text-[var(--color-text)] tabular-nums">
                            {formatPaiseToINR(exp.amountPaise)}
                          </span>
                          {canModify && (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingExpense(exp);
                                  setExpenseModalOpen(true);
                                }}
                                aria-label={`Edit ${exp.title}`}
                                className="p-1.5 rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-text)] cursor-pointer"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeletingExpense(exp)}
                                aria-label={`Delete ${exp.title}`}
                                className="p-1.5 rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-danger-soft)] hover:text-[var(--color-danger)] cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          )}
                        </div>
                      </Card>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ITINERARY TAB */}
          {activeTab === 'itinerary' && (
            <ItineraryTab
              tripId={trip.id}
              stops={stops}
              isOwner={isOwner}
              onRefresh={refreshStops}
            />
          )}

          {/* SETTLEMENTS TAB */}
          {activeTab === 'settlements' && (
            <SettlementsTab summary={summary} settlements={settlements} />
          )}

          {/* MODALS */}
          <EditTripModal
            open={editTripOpen}
            onClose={() => setEditTripOpen(false)}
            trip={trip}
            onUpdated={(updated) => setTrip(updated)}
          />

          <ParticipantsModal
            open={participantsOpen}
            onClose={() => setParticipantsOpen(false)}
            trip={trip}
            isOwner={isOwner}
            onUpdated={(updated) => {
              setTrip(updated);
              refreshFinancials();
            }}
          />

          <ExpenseModal
            open={expenseModalOpen}
            onClose={() => setExpenseModalOpen(false)}
            trip={trip}
            expense={editingExpense}
            onSaved={refreshFinancials}
          />

          <ConfirmDialog
            open={deleteTripOpen}
            onClose={() => setDeleteTripOpen(false)}
            onConfirm={handleDeleteTrip}
            loading={mutating}
            title="Delete trip"
            description={`Are you sure you want to delete "${trip.title}"? All expenses and itinerary stops for this trip will be permanently removed.`}
            confirmLabel="Delete trip"
          />

          <ConfirmDialog
            open={Boolean(deletingExpense)}
            onClose={() => setDeletingExpense(null)}
            onConfirm={handleDeleteExpense}
            loading={mutating}
            title="Delete expense"
            description={`Delete "${deletingExpense?.title}" (${formatPaiseToINR(
              deletingExpense?.amountPaise || 0
            )})? Balances and settlements will recalculate automatically.`}
            confirmLabel="Delete expense"
          />
        </div>
      ) : null}
    </AppShell>
  );
}
