import mongoose from 'mongoose';
import { Trip } from '../models/Trip.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export function requireTripAccess({ ownerOnly = false } = {}) {
  return asyncHandler(async (req, _res, next) => {
    const { tripId } = req.params;

    if (!mongoose.isValidObjectId(tripId)) {
      throw ApiError.badRequest('VALIDATION_ERROR', 'Invalid trip identifier.', [
        { field: 'tripId', message: 'Invalid trip ID format.' }
      ]);
    }

    const trip = await Trip.findById(tripId);
    if (!trip) {
      throw ApiError.notFound('Trip not found.');
    }

    const userId = req.user._id;
    const isOwner = trip.owner.equals(userId);
    const isMember =
      isOwner ||
      trip.participants.some((p) => p.user && p.user.equals(userId));

    if (!isMember) {
      throw ApiError.forbidden('You do not have access to this trip.');
    }

    if (ownerOnly && !isOwner) {
      throw ApiError.forbidden('Only the trip owner can perform this action.');
    }

    req.trip = trip;
    req.isTripOwner = isOwner;
    next();
  });
}
