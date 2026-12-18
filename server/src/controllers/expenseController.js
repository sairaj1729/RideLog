import * as expenseService from '../services/expenseService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listExpenses = asyncHandler(async (req, res) => {
  const expenses = await expenseService.listExpenses(req.trip, req.query);
  res.status(200).json({ success: true, data: { expenses } });
});

export const createExpense = asyncHandler(async (req, res) => {
  const expense = await expenseService.createExpense(req.trip, req.user, req.body);
  res.status(201).json({
    success: true,
    data: { expense },
    message: 'Expense added successfully.'
  });
});

export const updateExpense = asyncHandler(async (req, res) => {
  const expense = await expenseService.updateExpense(
    req.trip,
    req.user,
    req.isTripOwner,
    req.params.expenseId,
    req.body
  );
  res.status(200).json({
    success: true,
    data: { expense },
    message: 'Expense updated successfully.'
  });
});

export const deleteExpense = asyncHandler(async (req, res) => {
  await expenseService.deleteExpense(
    req.trip,
    req.user,
    req.isTripOwner,
    req.params.expenseId
  );
  res.status(200).json({
    success: true,
    data: null,
    message: 'Expense deleted successfully.'
  });
});

export const getSummary = asyncHandler(async (req, res) => {
  const summary = await expenseService.getTripSummary(req.trip);
  res.status(200).json({ success: true, data: summary });
});

export const getSettlements = asyncHandler(async (req, res) => {
  const settlements = await expenseService.getTripSettlements(req.trip);
  res.status(200).json({ success: true, data: settlements });
});
