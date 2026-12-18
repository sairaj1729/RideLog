import { Router } from 'express';
import {
  addParticipant,
  createTrip,
  deleteTrip,
  getTrip,
  listTrips,
  removeParticipant,
  updateTrip
} from '../controllers/tripController.js';
import {
  createExpense,
  deleteExpense,
  getSettlements,
  getSummary,
  listExpenses,
  updateExpense
} from '../controllers/expenseController.js';
import {
  createStop,
  deleteStop,
  listStops,
  reorderStops,
  updateStop
} from '../controllers/stopController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { requireTripAccess } from '../middleware/tripAccessMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import {
  addParticipantSchema,
  createTripSchema,
  listTripsQuerySchema,
  updateTripSchema
} from '../validators/tripValidator.js';
import {
  createExpenseSchema,
  listExpensesQuerySchema,
  updateExpenseSchema
} from '../validators/expenseValidator.js';
import {
  createStopSchema,
  reorderStopsSchema,
  updateStopSchema
} from '../validators/stopValidator.js';

const router = Router();

router.use(requireAuth);

// Trips
router.get('/', validate(listTripsQuerySchema, 'query'), listTrips);
router.post('/', validate(createTripSchema), createTrip);
router.get('/:tripId', requireTripAccess(), getTrip);
router.patch('/:tripId', requireTripAccess({ ownerOnly: true }), validate(updateTripSchema), updateTrip);
router.delete('/:tripId', requireTripAccess({ ownerOnly: true }), deleteTrip);

// Participants
router.post(
  '/:tripId/participants',
  requireTripAccess({ ownerOnly: true }),
  validate(addParticipantSchema),
  addParticipant
);
router.delete(
  '/:tripId/participants/:participantId',
  requireTripAccess({ ownerOnly: true }),
  removeParticipant
);

// Expenses
router.get(
  '/:tripId/expenses',
  requireTripAccess(),
  validate(listExpensesQuerySchema, 'query'),
  listExpenses
);
router.post(
  '/:tripId/expenses',
  requireTripAccess(),
  validate(createExpenseSchema),
  createExpense
);
router.patch(
  '/:tripId/expenses/:expenseId',
  requireTripAccess(),
  validate(updateExpenseSchema),
  updateExpense
);
router.delete(
  '/:tripId/expenses/:expenseId',
  requireTripAccess(),
  deleteExpense
);

// Summary & Settlements
router.get('/:tripId/summary', requireTripAccess(), getSummary);
router.get('/:tripId/settlements', requireTripAccess(), getSettlements);

// Itinerary Stops
router.get('/:tripId/stops', requireTripAccess(), listStops);
router.post(
  '/:tripId/stops',
  requireTripAccess({ ownerOnly: true }),
  validate(createStopSchema),
  createStop
);
router.patch(
  '/:tripId/stops/reorder',
  requireTripAccess({ ownerOnly: true }),
  validate(reorderStopsSchema),
  reorderStops
);
router.patch(
  '/:tripId/stops/:stopId',
  requireTripAccess({ ownerOnly: true }),
  validate(updateStopSchema),
  updateStop
);
router.delete(
  '/:tripId/stops/:stopId',
  requireTripAccess({ ownerOnly: true }),
  deleteStop
);

export default router;
