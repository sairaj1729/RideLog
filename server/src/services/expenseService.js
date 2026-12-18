import mongoose from 'mongoose';
import { Expense } from '../models/Expense.js';
import { ApiError } from '../utils/ApiError.js';
import { parseRupeesToPaise } from '../utils/currency.js';
import { calculateSettlements, computeTripSummary } from './settlementService.js';

function serializeExpense(expenseDoc, participantNameMap) {
  const obj = expenseDoc.toObject ? expenseDoc.toObject() : expenseDoc;
  const paidById = obj.paidBy.toString();
  const splitAmongIds = (obj.splitAmong || []).map((id) => id.toString());

  return {
    id: obj._id.toString(),
    trip: obj.trip.toString(),
    title: obj.title,
    amountPaise: obj.amountPaise,
    category: obj.category,
    paidBy: paidById,
    paidByName: participantNameMap.get(paidById) || 'Unknown',
    splitAmong: splitAmongIds,
    splitAmongNames: splitAmongIds.map((id) => participantNameMap.get(id) || 'Unknown'),
    expenseDate: obj.expenseDate,
    notes: obj.notes || '',
    createdBy: obj.createdBy.toString(),
    createdAt: obj.createdAt,
    updatedAt: obj.updatedAt
  };
}

function buildParticipantNameMap(trip) {
  const map = new Map();
  for (const p of trip.participants) {
    map.set(p._id.toString(), p.name);
  }
  return map;
}

function validateTripParticipants(trip, paidBy, splitAmong) {
  const validIds = new Set(trip.participants.map((p) => p._id.toString()));

  if (paidBy !== undefined && !validIds.has(paidBy)) {
    throw ApiError.badRequest('VALIDATION_ERROR', 'Please check the submitted fields.', [
      { field: 'paidBy', message: 'Selected payer does not belong to this trip.' }
    ]);
  }

  if (splitAmong !== undefined) {
    for (const id of splitAmong) {
      if (!validIds.has(id)) {
        throw ApiError.badRequest('VALIDATION_ERROR', 'Please check the submitted fields.', [
          {
            field: 'splitAmong',
            message: 'All split participants must belong to this trip.'
          }
        ]);
      }
    }
  }
}

export async function listExpenses(trip, { category, paidBy }) {
  const filter = { trip: trip._id };
  if (category) filter.category = category;
  if (paidBy) filter.paidBy = paidBy;

  const expenses = await Expense.find(filter).sort({ expenseDate: -1, createdAt: -1 });
  const nameMap = buildParticipantNameMap(trip);

  return expenses.map((e) => serializeExpense(e, nameMap));
}

export async function createExpense(trip, user, data) {
  validateTripParticipants(trip, data.paidBy, data.splitAmong);
  const amountPaise = parseRupeesToPaise(data.amount);

  const expense = await Expense.create({
    trip: trip._id,
    title: data.title,
    amountPaise,
    category: data.category,
    paidBy: data.paidBy,
    splitAmong: data.splitAmong,
    expenseDate: data.expenseDate ? new Date(data.expenseDate) : new Date(),
    notes: data.notes || '',
    createdBy: user._id
  });

  const nameMap = buildParticipantNameMap(trip);
  return serializeExpense(expense, nameMap);
}

export async function updateExpense(trip, user, isTripOwner, expenseId, data) {
  if (!mongoose.isValidObjectId(expenseId)) {
    throw ApiError.badRequest('VALIDATION_ERROR', 'Invalid expense ID.', [
      { field: 'expenseId', message: 'Invalid expense ID format.' }
    ]);
  }

  const expense = await Expense.findOne({ _id: expenseId, trip: trip._id });
  if (!expense) {
    throw ApiError.notFound('Expense not found.');
  }

  const isCreator = expense.createdBy.equals(user._id);
  if (!isTripOwner && !isCreator) {
    throw ApiError.forbidden('You can only edit expenses you created.');
  }

  validateTripParticipants(trip, data.paidBy, data.splitAmong);

  if (data.title !== undefined) expense.title = data.title;
  if (data.amount !== undefined) expense.amountPaise = parseRupeesToPaise(data.amount);
  if (data.category !== undefined) expense.category = data.category;
  if (data.paidBy !== undefined) expense.paidBy = data.paidBy;
  if (data.splitAmong !== undefined) expense.splitAmong = data.splitAmong;
  if (data.expenseDate !== undefined) expense.expenseDate = new Date(data.expenseDate);
  if (data.notes !== undefined) expense.notes = data.notes;

  await expense.save();
  const nameMap = buildParticipantNameMap(trip);
  return serializeExpense(expense, nameMap);
}

export async function deleteExpense(trip, user, isTripOwner, expenseId) {
  if (!mongoose.isValidObjectId(expenseId)) {
    throw ApiError.badRequest('VALIDATION_ERROR', 'Invalid expense ID.', [
      { field: 'expenseId', message: 'Invalid expense ID format.' }
    ]);
  }

  const expense = await Expense.findOne({ _id: expenseId, trip: trip._id });
  if (!expense) {
    throw ApiError.notFound('Expense not found.');
  }

  const isCreator = expense.createdBy.equals(user._id);
  if (!isTripOwner && !isCreator) {
    throw ApiError.forbidden('You can only delete expenses you created.');
  }

  await expense.deleteOne();
}

export async function getTripSummary(trip) {
  const expenses = await Expense.find({ trip: trip._id });
  return computeTripSummary(trip.participants, expenses);
}

export async function getTripSettlements(trip) {
  const expenses = await Expense.find({ trip: trip._id });
  const summary = computeTripSummary(trip.participants, expenses);
  return calculateSettlements(summary.participants);
}
