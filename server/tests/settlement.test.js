import { describe, it, expect } from '@jest/globals';
import {
  allocateEqualExpense,
  calculateSettlements,
  computeTripSummary
} from '../src/services/settlementService.js';
import { parseRupeesToPaise } from '../src/utils/currency.js';

describe('Currency parsing (parseRupeesToPaise)', () => {
  it('converts integer and 2-decimal rupee values to exact integer paise', () => {
    expect(parseRupeesToPaise(100)).toBe(10000);
    expect(parseRupeesToPaise('2400.50')).toBe(240050);
    expect(parseRupeesToPaise('0.01')).toBe(1);
    expect(parseRupeesToPaise('19.99')).toBe(1999);
  });

  it('rejects >2 decimal places, zero, negative, and non-numeric values', () => {
    expect(() => parseRupeesToPaise('10.123')).toThrow();
    expect(() => parseRupeesToPaise(0)).toThrow();
    expect(() => parseRupeesToPaise(-50)).toThrow();
    expect(() => parseRupeesToPaise('abc')).toThrow();
  });
});

describe('Expense allocation & settlement engine', () => {
  it('1. handles no expenses -> zero balances and no transfers', () => {
    const participants = [
      { _id: 'p1', name: 'Gaurav', role: 'owner' },
      { _id: 'p2', name: 'Rahul', role: 'guest' }
    ];
    const summary = computeTripSummary(participants, []);
    expect(summary.totalSpendPaise).toBe(0);
    expect(summary.participants.every((p) => p.netBalancePaise === 0)).toBe(true);

    const settlements = calculateSettlements(summary.participants);
    expect(settlements.transfers).toEqual([]);
    expect(settlements.isBalanced).toBe(true);
  });

  it('2. handles one participant -> share equals paid, no transfer', () => {
    const participants = [{ _id: 'p1', name: 'Gaurav', role: 'owner' }];
    const expenses = [
      { amountPaise: 150000, category: 'fuel', paidBy: 'p1', splitAmong: ['p1'] }
    ];
    const summary = computeTripSummary(participants, expenses);
    expect(summary.totalSpendPaise).toBe(150000);
    expect(summary.participants[0].paidPaise).toBe(150000);
    expect(summary.participants[0].sharePaise).toBe(150000);
    expect(summary.participants[0].netBalancePaise).toBe(0);

    const settlements = calculateSettlements(summary.participants);
    expect(settlements.transfers).toEqual([]);
    expect(settlements.isBalanced).toBe(true);
  });

  it('3. matches four-person worked example exactly', () => {
    // Gaurav paid 4000, Rahul paid 2000, Sairaj paid 1000, Aman paid 0; shared equally
    const participants = [
      { _id: 'p1', name: 'Gaurav', role: 'owner' },
      { _id: 'p2', name: 'Rahul', role: 'guest' },
      { _id: 'p3', name: 'Sairaj', role: 'guest' },
      { _id: 'p4', name: 'Aman', role: 'guest' }
    ];
    const allIds = ['p1', 'p2', 'p3', 'p4'];
    const expenses = [
      { amountPaise: 400000, category: 'stay', paidBy: 'p1', splitAmong: allIds },
      { amountPaise: 200000, category: 'fuel', paidBy: 'p2', splitAmong: allIds },
      { amountPaise: 100000, category: 'food', paidBy: 'p3', splitAmong: allIds }
    ];

    const summary = computeTripSummary(participants, expenses);
    expect(summary.totalSpendPaise).toBe(700000);

    const byName = Object.fromEntries(summary.participants.map((p) => [p.name, p]));
    expect(byName.Gaurav.netBalancePaise).toBe(225000);
    expect(byName.Rahul.netBalancePaise).toBe(25000);
    expect(byName.Sairaj.netBalancePaise).toBe(-75000);
    expect(byName.Aman.netBalancePaise).toBe(-175000);

    const netSum = summary.participants.reduce((acc, p) => acc + p.netBalancePaise, 0);
    expect(netSum).toBe(0);

    const settlements = calculateSettlements(summary.participants);
    expect(settlements.isBalanced).toBe(false);
    expect(settlements.transfers).toEqual([
      {
        fromParticipantId: 'p4',
        fromName: 'Aman',
        toParticipantId: 'p1',
        toName: 'Gaurav',
        amountPaise: 175000
      },
      {
        fromParticipantId: 'p3',
        fromName: 'Sairaj',
        toParticipantId: 'p1',
        toName: 'Gaurav',
        amountPaise: 50000
      },
      {
        fromParticipantId: 'p3',
        fromName: 'Sairaj',
        toParticipantId: 'p2',
        toName: 'Rahul',
        amountPaise: 25000
      }
    ]);
  });

  it('4. distributes uneven paise split deterministically', () => {
    // ₹100 (10000 paise) shared by 3 -> 3334, 3333, 3333 sorted lexicographically by ID
    const shares = allocateEqualExpense(10000, ['p3', 'p1', 'p2']);
    expect(shares.get('p1')).toBe(3334);
    expect(shares.get('p2')).toBe(3333);
    expect(shares.get('p3')).toBe(3333);
    expect(shares.get('p1') + shares.get('p2') + shares.get('p3')).toBe(10000);
  });

  it('5 & 6. handles payer excluded from split and participant excluded from expense', () => {
    const participants = [
      { _id: 'p1', name: 'Gaurav', role: 'owner' },
      { _id: 'p2', name: 'Rahul', role: 'guest' },
      { _id: 'p3', name: 'Aman', role: 'guest' }
    ];
    // Gaurav pays 1000 for Rahul only; Aman is excluded
    const expenses = [
      { amountPaise: 100000, category: 'food', paidBy: 'p1', splitAmong: ['p2'] }
    ];
    const summary = computeTripSummary(participants, expenses);
    const byName = Object.fromEntries(summary.participants.map((p) => [p.name, p]));

    expect(byName.Gaurav.paidPaise).toBe(100000);
    expect(byName.Gaurav.sharePaise).toBe(0);
    expect(byName.Gaurav.netBalancePaise).toBe(100000);

    expect(byName.Rahul.paidPaise).toBe(0);
    expect(byName.Rahul.sharePaise).toBe(100000);
    expect(byName.Rahul.netBalancePaise).toBe(-100000);

    expect(byName.Aman.paidPaise).toBe(0);
    expect(byName.Aman.sharePaise).toBe(0);
    expect(byName.Aman.netBalancePaise).toBe(0);

    // Zero balance omitted from transfers
    const settlements = calculateSettlements(summary.participants);
    expect(settlements.transfers).toEqual([
      {
        fromParticipantId: 'p2',
        fromName: 'Rahul',
        toParticipantId: 'p1',
        toName: 'Gaurav',
        amountPaise: 100000
      }
    ]);
  });

  it('7, 8, 9, 10. aggregates multiple expenses, reconciles sum to zero and transfer totals', () => {
    const participants = [
      { _id: 'a', name: 'Alice', role: 'owner' },
      { _id: 'b', name: 'Bob', role: 'guest' },
      { _id: 'c', name: 'Charlie', role: 'guest' }
    ];
    const expenses = [
      { amountPaise: 10000, category: 'food', paidBy: 'a', splitAmong: ['a', 'b', 'c'] },
      { amountPaise: 5000, category: 'fuel', paidBy: 'b', splitAmong: ['a', 'b'] },
      { amountPaise: 3000, category: 'other', paidBy: 'c', splitAmong: ['c'] }
    ];

    const summary = computeTripSummary(participants, expenses);
    const netSum = summary.participants.reduce((s, p) => s + p.netBalancePaise, 0);
    expect(netSum).toBe(0);

    const settlements = calculateSettlements(summary.participants);
    const totalTransfers = settlements.transfers.reduce((s, t) => s + t.amountPaise, 0);
    const totalDebtor = summary.participants
      .filter((p) => p.netBalancePaise < 0)
      .reduce((s, p) => s + -p.netBalancePaise, 0);
    const totalCreditor = summary.participants
      .filter((p) => p.netBalancePaise > 0)
      .reduce((s, p) => s + p.netBalancePaise, 0);

    expect(totalTransfers).toBe(totalDebtor);
    expect(totalTransfers).toBe(totalCreditor);
  });

  it('11. rejects non-safe-integer or non-finite inputs in settlement helpers', () => {
    expect(() => allocateEqualExpense(Number.MAX_SAFE_INTEGER + 1, ['a', 'b'])).toThrow();
    expect(() => allocateEqualExpense(100.5, ['a', 'b'])).toThrow();
    expect(() =>
      calculateSettlements([
        { participantId: 'a', name: 'Alice', netBalancePaise: NaN },
        { participantId: 'b', name: 'Bob', netBalancePaise: 0 }
      ])
    ).toThrow();
    expect(() =>
      calculateSettlements([
        { participantId: 'a', name: 'Alice', netBalancePaise: Infinity },
        { participantId: 'b', name: 'Bob', netBalancePaise: -Infinity }
      ])
    ).toThrow();
    expect(() =>
      calculateSettlements([
        { participantId: 'a', name: 'Alice', netBalancePaise: 10.5 },
        { participantId: 'b', name: 'Bob', netBalancePaise: -10.5 }
      ])
    ).toThrow();
  });

  it('12. balances a nine-person trip when the payer is excluded from an expense', () => {
    const participants = Array.from({ length: 9 }, (_, index) => ({
      _id: `p${index + 1}`,
      name: `Participant ${index + 1}`,
      role: index === 0 ? 'owner' : 'guest'
    }));
    const expenses = [
      {
        amountPaise: 3_800_000,
        category: 'food',
        paidBy: 'p1',
        splitAmong: participants.slice(1).map((participant) => participant._id)
      }
    ];

    const summary = computeTripSummary(participants, expenses);
    expect(summary.totalSpendPaise).toBe(3_800_000);
    expect(summary.participants.reduce((sum, participant) => sum + participant.netBalancePaise, 0)).toBe(0);

    const settlements = calculateSettlements(summary.participants);
    const totalTransfers = settlements.transfers.reduce((sum, transfer) => sum + transfer.amountPaise, 0);
    const totalDebtor = summary.participants
      .filter((participant) => participant.netBalancePaise < 0)
      .reduce((sum, participant) => sum - participant.netBalancePaise, 0);
    const totalCreditor = summary.participants
      .filter((participant) => participant.netBalancePaise > 0)
      .reduce((sum, participant) => sum + participant.netBalancePaise, 0);

    expect(settlements.isBalanced).toBe(false);
    expect(settlements.transfers).toHaveLength(8);
    expect(totalTransfers).toBe(3_800_000);
    expect(totalTransfers).toBe(totalDebtor);
    expect(totalTransfers).toBe(totalCreditor);
    expect(settlements.transfers.every((transfer) => transfer.toParticipantId === 'p1')).toBe(true);
    expect(settlements.transfers.every((transfer) => transfer.amountPaise === 475_000)).toBe(true);
  });
});
