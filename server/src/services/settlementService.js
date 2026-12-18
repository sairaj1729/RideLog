import { ApiError } from '../utils/ApiError.js';

/**
 * Deterministic comparator: normalized participant name (ASCII/code-unit order),
 * then participantId string. Avoids locale-dependent sorting differences.
 */
function stableParticipantOrder(a, b) {
  const nameA = a.name.trim().toLowerCase();
  const nameB = b.name.trim().toLowerCase();
  if (nameA < nameB) return -1;
  if (nameA > nameB) return 1;
  if (a.participantId < b.participantId) return -1;
  if (a.participantId > b.participantId) return 1;
  return 0;
}

/**
 * Allocates an integer paise amount equally among splitParticipantIds.
 * Any remainder paise is distributed 1 paise at a time to the first
 * `remainder` participants when sorted lexicographically by participant ID.
 */
export function allocateEqualExpense(amountPaise, splitParticipantIds) {
  if (!Number.isSafeInteger(amountPaise) || amountPaise <= 0) {
    throw new Error('amountPaise must be a positive safe integer');
  }
  if (!Array.isArray(splitParticipantIds) || splitParticipantIds.length === 0) {
    throw new Error('splitParticipantIds must be a non-empty array');
  }

  const sortedIds = [...splitParticipantIds].map((id) => String(id)).sort();
  const count = sortedIds.length;
  const baseShare = Math.floor(amountPaise / count);
  const remainder = amountPaise % count;

  const shares = new Map();
  let allocatedSum = 0;

  for (let i = 0; i < count; i++) {
    const share = baseShare + (i < remainder ? 1 : 0);
    shares.set(sortedIds[i], share);
    allocatedSum += share;
  }

  if (allocatedSum !== amountPaise) {
    throw new Error('Expense allocation sum mismatch');
  }

  return shares;
}

/**
 * Computes total spend, category totals, and per-participant paid/share/net balances
 * from trip participants and expense documents.
 */
export function computeTripSummary(participants, expenses) {
  const participantMap = new Map();

  for (const p of participants) {
    const pid = (p._id || p.participantId).toString();
    participantMap.set(pid, {
      participantId: pid,
      name: p.name,
      email: p.email ?? null,
      role: p.role,
      paidPaise: 0,
      sharePaise: 0,
      netBalancePaise: 0
    });
  }

  const categoryMap = new Map();
  let totalSpendPaise = 0;

  for (const expense of expenses) {
    const amountPaise = expense.amountPaise;
    const paidById = expense.paidBy.toString();
    const splitIds = expense.splitAmong.map((id) => id.toString());

    totalSpendPaise += amountPaise;
    if (!Number.isSafeInteger(totalSpendPaise)) {
      throw ApiError.internal('Total trip expenditure exceeds safe integer range.');
    }

    const payerEntry = participantMap.get(paidById);
    if (!payerEntry) {
      throw ApiError.internal('Expense references an unknown payer.');
    }
    payerEntry.paidPaise += amountPaise;

    categoryMap.set(
      expense.category,
      (categoryMap.get(expense.category) || 0) + amountPaise
    );

    const shares = allocateEqualExpense(amountPaise, splitIds);
    for (const [pid, share] of shares.entries()) {
      const memberEntry = participantMap.get(pid);
      if (!memberEntry) {
        throw ApiError.internal('Expense references an unknown split participant.');
      }
      memberEntry.sharePaise += share;
    }
  }

  let netSum = 0;
  const participantSummaries = [];

  for (const entry of participantMap.values()) {
    entry.netBalancePaise = entry.paidPaise - entry.sharePaise;
    netSum += entry.netBalancePaise;
    participantSummaries.push(entry);
  }

  if (netSum !== 0) {
    throw ApiError.internal('Participant balances failed to reconcile to zero.');
  }

  const categoryTotals = Array.from(categoryMap.entries())
    .map(([category, amountPaise]) => ({ category, amountPaise }))
    .sort((a, b) => b.amountPaise - a.amountPaise);

  return {
    totalSpendPaise,
    participantCount: participantSummaries.length,
    participants: participantSummaries,
    categoryTotals
  };
}

/**
 * Greedy two-pointer settlement algorithm operating strictly in integer paise.
 * Zero balances are omitted. Output is deterministic via stableParticipantOrder.
 */
export function calculateSettlements(participantBalances) {
  for (const p of participantBalances) {
    if (!Number.isSafeInteger(p.netBalancePaise)) {
      throw new Error('All participant netBalancePaise values must be safe integers');
    }
  }

  const debtors = participantBalances
    .filter((p) => p.netBalancePaise < 0)
    .map((p) => ({
      participantId: p.participantId.toString(),
      name: p.name,
      remaining: -p.netBalancePaise
    }))
    .sort(stableParticipantOrder);

  const creditors = participantBalances
    .filter((p) => p.netBalancePaise > 0)
    .map((p) => ({
      participantId: p.participantId.toString(),
      name: p.name,
      remaining: p.netBalancePaise
    }))
    .sort(stableParticipantOrder);

  const transfers = [];
  let i = 0;
  let j = 0;

  while (i < debtors.length && j < creditors.length) {
    const amountPaise = Math.min(debtors[i].remaining, creditors[j].remaining);

    if (amountPaise > 0) {
      transfers.push({
        fromParticipantId: debtors[i].participantId,
        fromName: debtors[i].name,
        toParticipantId: creditors[j].participantId,
        toName: creditors[j].name,
        amountPaise
      });
    }

    debtors[i].remaining -= amountPaise;
    creditors[j].remaining -= amountPaise;

    if (debtors[i].remaining === 0) i++;
    if (creditors[j].remaining === 0) j++;
  }

  if (i !== debtors.length || j !== creditors.length) {
    throw ApiError.internal('Settlement balances do not reconcile.');
  }

  return {
    transfers,
    isBalanced: transfers.length === 0
  };
}
