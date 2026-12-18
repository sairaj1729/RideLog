import { ApiError } from './ApiError.js';

export const MAX_EXPENSE_PAISE = 100_000_000; // ₹10,00,000.00

/**
 * Converts a rupee amount (number or decimal string with up to 2 decimal places)
 * into integer paise without floating-point arithmetic.
 */
export function parseRupeesToPaise(amountInput) {
  if (amountInput === null || amountInput === undefined || amountInput === '') {
    throw ApiError.badRequest('VALIDATION_ERROR', 'Amount is required.', [
      { field: 'amount', message: 'Amount is required.' }
    ]);
  }

  const raw = typeof amountInput === 'number' ? String(amountInput) : String(amountInput).trim();

  if (!/^\d+(\.\d{1,2})?$/.test(raw)) {
    throw ApiError.badRequest('VALIDATION_ERROR', 'Please enter a valid amount.', [
      {
        field: 'amount',
        message: 'Amount must be a positive number with at most 2 decimal places.'
      }
    ]);
  }

  const [wholeStr, fracStr = ''] = raw.split('.');
  const whole = Number(wholeStr);
  const frac = Number(fracStr.padEnd(2, '0'));
  const paise = whole * 100 + frac;

  if (!Number.isSafeInteger(paise) || paise <= 0) {
    throw ApiError.badRequest('VALIDATION_ERROR', 'Amount must be greater than zero.', [
      { field: 'amount', message: 'Amount must be greater than 0.' }
    ]);
  }

  if (paise > MAX_EXPENSE_PAISE) {
    throw ApiError.badRequest('VALIDATION_ERROR', 'Amount exceeds maximum allowed.', [
      { field: 'amount', message: 'Amount cannot exceed ₹10,00,000.' }
    ]);
  }

  return paise;
}
