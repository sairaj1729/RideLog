# 7. Business Logic and Calculations

## 7.1 Currency
- UI displays INR (₹).
- API may accept decimal rupees, but convert once on server to integer paise.
- Persist `amountPaise` as an integer.
- Use `Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" })` for display after converting paise to rupees.
- Reject values with more than two decimal places.
- Never use floating-point values for balance calculations.

## 7.2 Expense allocation
For each expense:
- `amountPaise` is the full amount paid.
- `paidBy` receives credit for the entire amount.
- `splitAmong` is the set of participants who share the cost.
- Split equally among selected participants.
- If the amount does not divide evenly, distribute remaining paise deterministically: sort participant IDs lexicographically and give one extra paise to the first `remainder` participants. Document this rule in UI/help text if a paise-level remainder occurs.
- Payer does not have to be in `splitAmong`.

Example: ₹100 shared by 3 participants -> ₹33.34, ₹33.33, ₹33.33 using deterministic remainder allocation.

## 7.3 Participant balances
For each participant:
- `paidPaise` = sum of all expense amounts where participant is `paidBy`.
- `sharePaise` = sum of allocated shares for expenses where participant is in `splitAmong`.
- `netBalancePaise = paidPaise - sharePaise`.
Interpretation:
- Positive: participant should receive money.
- Negative: participant owes money.
- Zero: participant is even.

Invariant:
`sum(netBalancePaise for all participants) === 0`.
If this is not true, return an internal calculation error and log safe diagnostic context (not secrets).

## 7.4 Settlement algorithm
Goal: generate transfers from debtors (negative balances) to creditors (positive balances), with no money created or lost. A greedy two-pointer approach is sufficient and minimizes transfers for the common case, though it is not guaranteed to produce the globally minimum number of transfers for every possible balance set.

Algorithm:
1. Build debtors with amount owed = `-netBalancePaise`.
2. Build creditors with amount receivable = `netBalancePaise`.
3. Remove zero balances.
4. Sort both lists deterministically (e.g. by participant name then participant ID).
5. While debtors and creditors remain:
   - transfer `min(debtor.remaining, creditor.remaining)`.
   - record debtor -> creditor transfer.
   - subtract transfer from both remaining amounts.
   - advance any side that reaches zero.
6. Ensure all remaining amounts are zero.

Pseudocode:
```js
function calculateSettlements(balances) {
  const debtors = balances
    .filter(x => x.netBalancePaise < 0)
    .map(x => ({ ...x, remaining: -x.netBalancePaise }))
    .sort(stableOrder);

  const creditors = balances
    .filter(x => x.netBalancePaise > 0)
    .map(x => ({ ...x, remaining: x.netBalancePaise }))
    .sort(stableOrder);

  const transfers = [];
  let i = 0;
  let j = 0;

  while (i < debtors.length && j < creditors.length) {
    const amountPaise = Math.min(
      debtors[i].remaining,
      creditors[j].remaining
    );

    if (amountPaise > 0) {
      transfers.push({
        fromParticipantId: debtors[i].participantId,
        toParticipantId: creditors[j].participantId,
        amountPaise
      });
    }

    debtors[i].remaining -= amountPaise;
    creditors[j].remaining -= amountPaise;

    if (debtors[i].remaining === 0) i++;
    if (creditors[j].remaining === 0) j++;
  }

  if (i !== debtors.length || j !== creditors.length) {
    throw new Error("Settlement balances do not reconcile");
  }
  return transfers;
}
```
`stableOrder` should compare normalized name, then participant ID. Avoid locale-dependent non-determinism in tests if possible.

## 7.5 Worked example
Four participants:
- Gaurav paid ₹4,000.
- Rahul paid ₹2,000.
- Sairaj paid ₹1,000.
- Aman paid ₹0.
Assume the entire ₹7,000 is shared equally by all four.
- Total = ₹7,000.
- Each share = ₹1,750.
- Gaurav net = +₹2,250.
- Rahul net = +₹250.
- Sairaj net = -₹750.
- Aman net = -₹1,750.

Suggested transfers:
- Aman -> Gaurav: ₹1,750.
- Sairaj -> Gaurav: ₹500.
- Sairaj -> Rahul: ₹250.

Total paid by debtors = ₹2,500. Total received by creditors = ₹2,500.

## 7.6 Important edge cases
- No expenses: all balances zero; no transfers.
- One participant: share equals what they paid; no transfer.
- Payer excluded from split: payer still receives credit; selected members share the expense.
- Participant excluded from a particular expense: no share allocated to them.
- Uneven split remainder: deterministic paise allocation.
- Multiple expenses: aggregate before settlement.
- Zero balance: omitted from transfer list.
- Invalid or deleted participant reference: reject write; do not silently ignore.
- Negative/zero amount: reject.
- Duplicate split participant IDs: reject.
- All participant balances must sum to zero.

## 7.7 Trip status
Status is explicitly selected/managed by the trip owner in MVP. Do not automatically change status based on current date unless clearly implemented and documented.
