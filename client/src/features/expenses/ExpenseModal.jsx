import { useEffect, useMemo, useState } from 'react';
import { Modal } from '../../components/ui/Modal.jsx';
import { Input, Select, Textarea } from '../../components/ui/FormControls.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { useToast } from '../../components/ui/Toast.jsx';
import { expenseApi } from './expenseApi.js';
import {
  CATEGORY_META,
  formatPaiseToINR,
  formatPaiseToRupeesInput,
  toDateInputValue
} from '../../lib/formatters.js';
import { getApiErrorMessage, getApiFieldErrors } from '../../lib/api.js';

export function ExpenseModal({ open, onClose, trip, expense = null, onSaved }) {
  const { showToast } = useToast();
  const isEditing = Boolean(expense);

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('food');
  const [paidBy, setPaidBy] = useState('');
  const [splitAmong, setSplitAmong] = useState([]);
  const [expenseDate, setExpenseDate] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open || !trip) return;
    if (expense) {
      setTitle(expense.title || '');
      setAmount(formatPaiseToRupeesInput(expense.amountPaise));
      setCategory(expense.category || 'other');
      setPaidBy(expense.paidBy || trip.participants[0]?.id || '');
      setSplitAmong(expense.splitAmong || []);
      setExpenseDate(toDateInputValue(expense.expenseDate));
      setNotes(expense.notes || '');
    } else {
      setTitle('');
      setAmount('');
      setCategory('food');
      setPaidBy(trip.participants[0]?.id || '');
      setSplitAmong(trip.participants.map((p) => p.id));
      setExpenseDate(new Date().toISOString().slice(0, 10));
      setNotes('');
    }
    setErrors({});
    setServerError('');
  }, [open, trip, expense]);

  const toggleSplit = (participantId) => {
    setSplitAmong((prev) =>
      prev.includes(participantId)
        ? prev.filter((id) => id !== participantId)
        : [...prev, participantId]
    );
  };

  const selectAllSplit = () => {
    setSplitAmong(trip.participants.map((p) => p.id));
  };

  // Live equal-split preview in integer paise
  const previewShareText = useMemo(() => {
    const trimmed = String(amount).trim();
    if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) return null;
    const [w, f = ''] = trimmed.split('.');
    const paise = Number(w) * 100 + Number(f.padEnd(2, '0'));
    if (paise <= 0 || splitAmong.length === 0) return null;
    const perPerson = Math.floor(paise / splitAmong.length);
    const hasRemainder = paise % splitAmong.length !== 0;
    return `${formatPaiseToINR(perPerson)} per person${hasRemainder ? ' (±₹0.01 remainder)' : ''}`;
  }, [amount, splitAmong]);

  const validate = () => {
    const next = {};
    if (title.trim().length < 2) next.title = 'Title must be at least 2 characters.';
    const trimmed = String(amount).trim();
    if (!/^\d+(\.\d{1,2})?$/.test(trimmed) || Number(trimmed) <= 0) {
      next.amount = 'Enter a valid amount greater than 0 (up to 2 decimal places).';
    } else if (Number(trimmed) > 1000000) {
      next.amount = 'Amount cannot exceed ₹10,00,000.';
    }
    if (!paidBy) next.paidBy = 'Please select who paid.';
    if (splitAmong.length === 0) {
      next.splitAmong = 'Select at least one participant to split with.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    const payload = {
      title: title.trim(),
      amount: String(amount).trim(),
      category,
      paidBy,
      splitAmong,
      expenseDate: expenseDate || undefined,
      notes: notes.trim()
    };

    setSaving(true);
    try {
      if (isEditing) {
        await expenseApi.updateExpense(trip.id, expense.id, payload);
        showToast('Expense updated.');
      } else {
        await expenseApi.createExpense(trip.id, payload);
        showToast('Expense added.');
      }
      onSaved();
      onClose();
    } catch (err) {
      const fieldErrs = getApiFieldErrors(err);
      if (Object.keys(fieldErrs).length > 0) setErrors(fieldErrs);
      setServerError(getApiErrorMessage(err, 'Failed to save expense.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      preventClose={saving}
      title={isEditing ? 'Edit expense' : 'Add expense'}
    >
      {serverError && (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-[var(--color-danger)]/30 bg-[var(--color-danger-soft)] px-4 py-3 text-sm text-[#991B1B]"
        >
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Input
          label="Expense title"
          placeholder="e.g. Highway Fuel Stop"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          error={errors.title}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Amount (₹ INR)"
            type="number"
            step="0.01"
            min="0.01"
            placeholder="0.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            error={errors.amount}
          />
          <Select
            label="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {Object.entries(CATEGORY_META).map(([key, meta]) => (
              <option key={key} value={key}>
                {meta.label}
              </option>
            ))}
          </Select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            label="Paid by"
            value={paidBy}
            onChange={(e) => setPaidBy(e.target.value)}
            error={errors.paidBy}
          >
            {trip?.participants?.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </Select>
          <Input
            label="Expense date"
            type="date"
            value={expenseDate}
            onChange={(e) => setExpenseDate(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[var(--color-text)]">
              Split equally among ({splitAmong.length} selected)
            </span>
            <button
              type="button"
              onClick={selectAllSplit}
              className="text-xs font-medium text-[var(--color-primary)] hover:underline cursor-pointer"
            >
              Select all
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {trip?.participants?.map((p) => {
              const checked = splitAmong.includes(p.id);
              return (
                <label
                  key={p.id}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-xl border text-sm cursor-pointer transition-colors ${
                    checked
                      ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/5 text-[var(--color-text)] font-medium'
                      : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-muted)]'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleSplit(p.id)}
                    className="rounded accent-[var(--color-primary)]"
                  />
                  <span className="truncate">{p.name}</span>
                </label>
              );
            })}
          </div>
          {errors.splitAmong && (
            <p className="text-xs font-medium text-[var(--color-danger)]">{errors.splitAmong}</p>
          )}
          {previewShareText && (
            <p className="text-xs font-medium text-[var(--color-accent)] bg-[var(--color-accent-soft)] px-3 py-1.5 rounded-lg">
              Estimated share: {previewShareText}
            </p>
          )}
        </div>

        <Textarea
          label="Notes (optional)"
          rows={2}
          placeholder="Receipt details or remarks"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />

        <div className="flex justify-end gap-3 pt-2">
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" loading={saving}>
            {isEditing ? 'Update expense' : 'Save expense'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
