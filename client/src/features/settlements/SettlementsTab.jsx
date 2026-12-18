import { ArrowRight, CheckCircle2, Info } from 'lucide-react';
import { BalanceIndicator, Card } from '../../components/ui/Card.jsx';
import { EmptyState } from '../../components/ui/States.jsx';
import { formatPaiseToINR } from '../../lib/formatters.js';

export function SettlementsTab({ summary, settlements }) {
  const transfers = settlements?.transfers || [];
  const participants = summary?.participants || [];

  return (
    <div className="space-y-6">
      {/* Disclaimer */}
      <div className="flex items-start gap-3 rounded-xl border border-sky-200 bg-sky-50/70 px-4 py-3 text-xs sm:text-sm text-[#183B56]">
        <Info className="w-4 h-4 mt-0.5 shrink-0 text-[#2876B8]" />
        <p>
          <strong>Suggested settlement:</strong> These transfers are calculated from recorded
          expenses to bring everyone&apos;s balance to zero. No money is moved automatically.
        </p>
      </div>

      {/* Suggested Transfers */}
      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-[var(--color-text)]">
          Suggested transfers
        </h2>
        {transfers.length === 0 ? (
          <EmptyState
            icon={CheckCircle2}
            title="Everyone is settled"
            description="Everyone is settled based on recorded expenses. No transfers are needed."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {transfers.map((t, idx) => (
              <Card
                key={`${t.fromParticipantId}-${t.toParticipantId}-${idx}`}
                className="p-4 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="font-semibold text-sm text-[var(--color-warning)] truncate">
                    {t.fromName}
                  </span>
                  <ArrowRight className="w-4 h-4 text-[var(--color-text-muted)] shrink-0" />
                  <span className="font-semibold text-sm text-[var(--color-accent)] truncate">
                    {t.toName}
                  </span>
                </div>
                <span className="text-base font-semibold text-[var(--color-text)] tabular-nums shrink-0">
                  {formatPaiseToINR(t.amountPaise)}
                </span>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Participant Balances Breakdown */}
      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-[var(--color-text)]">
          How balances are calculated
        </h2>
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[var(--color-surface-muted)] text-xs uppercase tracking-wider text-[var(--color-text-muted)]">
                <tr>
                  <th className="px-5 py-3 font-medium">Participant</th>
                  <th className="px-5 py-3 font-medium text-right">Paid</th>
                  <th className="px-5 py-3 font-medium text-right">Fair Share</th>
                  <th className="px-5 py-3 font-medium text-right">Net Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)]">
                {participants.map((p) => (
                  <tr key={p.participantId} className="hover:bg-[var(--color-bg)]/50">
                    <td className="px-5 py-3.5 font-medium text-[var(--color-text)]">
                      {p.name}
                    </td>
                    <td className="px-5 py-3.5 text-right tabular-nums text-[var(--color-text)]">
                      {formatPaiseToINR(p.paidPaise)}
                    </td>
                    <td className="px-5 py-3.5 text-right tabular-nums text-[var(--color-text-muted)]">
                      {formatPaiseToINR(p.sharePaise)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <BalanceIndicator netBalancePaise={p.netBalancePaise} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}
