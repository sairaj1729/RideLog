import { z } from 'zod';
import mongoose from 'mongoose';

export const createStopSchema = z.object({
  name: z
    .string({ required_error: 'Stop name is required.' })
    .trim()
    .min(2, 'Stop name must be at least 2 characters.')
    .max(100, 'Stop name cannot exceed 100 characters.'),
  address: z
    .string()
    .trim()
    .max(250, 'Address cannot exceed 250 characters.')
    .optional()
    .nullable()
    .transform((v) => v || null),
  notes: z
    .string()
    .trim()
    .max(500, 'Notes cannot exceed 500 characters.')
    .optional()
    .nullable()
    .transform((v) => v || null),
  arrivalAt: z
    .string()
    .refine((val) => !val || !Number.isNaN(Date.parse(val)), 'Invalid arrival date/time.')
    .optional()
    .nullable()
    .transform((v) => (v ? new Date(v) : null))
});

export const updateStopSchema = z
  .object({
    name: z.string().trim().min(2).max(100).optional(),
    address: z
      .string()
      .trim()
      .max(250)
      .nullable()
      .optional()
      .transform((v) => (v === undefined ? undefined : v || null)),
    notes: z
      .string()
      .trim()
      .max(500)
      .nullable()
      .optional()
      .transform((v) => (v === undefined ? undefined : v || null)),
    arrivalAt: z
      .string()
      .refine((val) => !val || !Number.isNaN(Date.parse(val)), 'Invalid arrival date/time.')
      .nullable()
      .optional()
      .transform((v) => (v === undefined ? undefined : v ? new Date(v) : null))
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update.'
  });

export const reorderStopsSchema = z.object({
  orderedStopIds: z
    .array(
      z.string().refine((val) => mongoose.isValidObjectId(val), 'Invalid stop ID.')
    )
    .min(1, 'orderedStopIds must not be empty.')
});
