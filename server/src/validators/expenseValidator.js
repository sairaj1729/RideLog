import { z } from 'zod';
import mongoose from 'mongoose';
import { EXPENSE_CATEGORIES } from '../models/Expense.js';

const objectIdString = z
  .string({ required_error: 'Identifier is required.' })
  .refine((val) => mongoose.isValidObjectId(val), 'Invalid participant ID.');

export const createExpenseSchema = z.object({
  title: z
    .string({ required_error: 'Expense title is required.' })
    .trim()
    .min(2, 'Title must be at least 2 characters.')
    .max(100, 'Title cannot exceed 100 characters.'),
  amount: z.union([z.number(), z.string()]),
  category: z.enum(EXPENSE_CATEGORIES, {
    errorMap: () => ({ message: 'Please select a valid category.' })
  }),
  paidBy: objectIdString,
  splitAmong: z
    .array(objectIdString)
    .min(1, 'Select at least one participant to split with.')
    .refine((arr) => new Set(arr).size === arr.length, {
      message: 'Duplicate participants in split are not allowed.'
    }),
  expenseDate: z
    .string()
    .refine((val) => !Number.isNaN(Date.parse(val)), 'Please enter a valid date.')
    .optional(),
  notes: z
    .string()
    .trim()
    .max(500, 'Notes cannot exceed 500 characters.')
    .optional()
    .default('')
});

export const updateExpenseSchema = z
  .object({
    title: z.string().trim().min(2).max(100).optional(),
    amount: z.union([z.number(), z.string()]).optional(),
    category: z.enum(EXPENSE_CATEGORIES).optional(),
    paidBy: objectIdString.optional(),
    splitAmong: z
      .array(objectIdString)
      .min(1, 'Select at least one participant to split with.')
      .refine((arr) => new Set(arr).size === arr.length, {
        message: 'Duplicate participants in split are not allowed.'
      })
      .optional(),
    expenseDate: z
      .string()
      .refine((val) => !Number.isNaN(Date.parse(val)), 'Please enter a valid date.')
      .optional(),
    notes: z.string().trim().max(500).optional()
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update.'
  });

export const listExpensesQuerySchema = z.object({
  category: z.enum([...EXPENSE_CATEGORIES, '']).optional().default(''),
  paidBy: z
    .string()
    .optional()
    .default('')
    .refine((val) => !val || mongoose.isValidObjectId(val), 'Invalid paidBy ID.')
});
