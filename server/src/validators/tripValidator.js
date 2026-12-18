import { z } from 'zod';

const participantInputSchema = z.object({
  name: z
    .string({ required_error: 'Participant name is required.' })
    .trim()
    .min(1, 'Participant name is required.')
    .max(80, 'Participant name cannot exceed 80 characters.'),
  email: z
    .union([
      z.string().trim().toLowerCase().email('Please enter a valid email address.'),
      z.literal(''),
      z.null()
    ])
    .optional()
    .transform((val) => (!val ? null : val))
});

const dateSchema = z
  .string({ required_error: 'Date is required.' })
  .refine((val) => !Number.isNaN(Date.parse(val)), 'Please enter a valid date.');

export const createTripSchema = z
  .object({
    title: z
      .string({ required_error: 'Trip title is required.' })
      .trim()
      .min(3, 'Title must be at least 3 characters.')
      .max(80, 'Title cannot exceed 80 characters.'),
    destination: z
      .string({ required_error: 'Destination is required.' })
      .trim()
      .min(2, 'Destination must be at least 2 characters.')
      .max(100, 'Destination cannot exceed 100 characters.'),
    description: z
      .string()
      .trim()
      .max(1000, 'Description cannot exceed 1000 characters.')
      .optional()
      .default(''),
    startDate: dateSchema,
    endDate: dateSchema,
    status: z.enum(['planned', 'ongoing', 'completed']).optional().default('planned'),
    participants: z.array(participantInputSchema).max(50).optional().default([]),
    firstStop: z
      .object({
        name: z.string().trim().min(2).max(100),
        address: z.string().trim().max(250).optional().nullable(),
        notes: z.string().trim().max(500).optional().nullable(),
        arrivalAt: z.string().optional().nullable()
      })
      .optional()
      .nullable()
  })
  .refine((data) => new Date(data.endDate) >= new Date(data.startDate), {
    message: 'End date cannot precede start date.',
    path: ['endDate']
  });

export const updateTripSchema = z
  .object({
    title: z.string().trim().min(3).max(80).optional(),
    destination: z.string().trim().min(2).max(100).optional(),
    description: z.string().trim().max(1000).optional(),
    startDate: dateSchema.optional(),
    endDate: dateSchema.optional(),
    status: z.enum(['planned', 'ongoing', 'completed']).optional()
  })
  .refine(
    (data) => {
      if (data.startDate && data.endDate) {
        return new Date(data.endDate) >= new Date(data.startDate);
      }
      return true;
    },
    {
      message: 'End date cannot precede start date.',
      path: ['endDate']
    }
  );

export const listTripsQuerySchema = z.object({
  status: z.enum(['planned', 'ongoing', 'completed', '']).optional().default(''),
  search: z.string().trim().max(100).optional().default(''),
  page: z.coerce.number().int().min(1).max(1000).optional().default(1),
  limit: z.coerce.number().int().min(1).max(50).optional().default(20)
});

export const addParticipantSchema = participantInputSchema;
