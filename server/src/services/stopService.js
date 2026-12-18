import mongoose from 'mongoose';
import { Stop } from '../models/Stop.js';
import { ApiError } from '../utils/ApiError.js';

function serializeStop(stopDoc) {
  const obj = stopDoc.toObject ? stopDoc.toObject() : stopDoc;
  return {
    id: obj._id.toString(),
    trip: obj.trip.toString(),
    name: obj.name,
    address: obj.address ?? null,
    notes: obj.notes ?? null,
    arrivalAt: obj.arrivalAt ?? null,
    order: obj.order,
    createdAt: obj.createdAt,
    updatedAt: obj.updatedAt
  };
}

export async function listStops(tripId) {
  const stops = await Stop.find({ trip: tripId }).sort({ order: 1, createdAt: 1 });
  return stops.map(serializeStop);
}

export async function createStop(tripId, data) {
  const lastStop = await Stop.findOne({ trip: tripId }).sort({ order: -1 }).select('order');
  const nextOrder = lastStop ? lastStop.order + 1 : 0;

  const stop = await Stop.create({
    trip: tripId,
    name: data.name,
    address: data.address ?? null,
    notes: data.notes ?? null,
    arrivalAt: data.arrivalAt ?? null,
    order: nextOrder
  });

  return serializeStop(stop);
}

export async function updateStop(tripId, stopId, data) {
  if (!mongoose.isValidObjectId(stopId)) {
    throw ApiError.badRequest('VALIDATION_ERROR', 'Invalid stop ID.', [
      { field: 'stopId', message: 'Invalid stop ID format.' }
    ]);
  }

  const stop = await Stop.findOne({ _id: stopId, trip: tripId });
  if (!stop) {
    throw ApiError.notFound('Stop not found.');
  }

  if (data.name !== undefined) stop.name = data.name;
  if (data.address !== undefined) stop.address = data.address;
  if (data.notes !== undefined) stop.notes = data.notes;
  if (data.arrivalAt !== undefined) stop.arrivalAt = data.arrivalAt;

  await stop.save();
  return serializeStop(stop);
}

export async function deleteStop(tripId, stopId) {
  if (!mongoose.isValidObjectId(stopId)) {
    throw ApiError.badRequest('VALIDATION_ERROR', 'Invalid stop ID.', [
      { field: 'stopId', message: 'Invalid stop ID format.' }
    ]);
  }

  const stop = await Stop.findOne({ _id: stopId, trip: tripId });
  if (!stop) {
    throw ApiError.notFound('Stop not found.');
  }

  await stop.deleteOne();

  // Re-compact remaining stop orders
  const remaining = await Stop.find({ trip: tripId }).sort({ order: 1 });
  await Promise.all(
    remaining.map((s, idx) => {
      if (s.order !== idx) {
        s.order = idx;
        return s.save();
      }
      return null;
    })
  );
}

export async function reorderStops(tripId, orderedStopIds) {
  const existingStops = await Stop.find({ trip: tripId }).sort({ order: 1 });
  const existingIds = existingStops.map((s) => s._id.toString());

  const uniqueSubmitted = new Set(orderedStopIds);
  if (
    uniqueSubmitted.size !== orderedStopIds.length ||
    orderedStopIds.length !== existingIds.length ||
    !existingIds.every((id) => uniqueSubmitted.has(id))
  ) {
    throw ApiError.badRequest(
      'VALIDATION_ERROR',
      'Submitted stop IDs must match all stops in this trip.',
      [{ field: 'orderedStopIds', message: 'Invalid stop ordering set.' }]
    );
  }

  const stopMap = new Map(existingStops.map((s) => [s._id.toString(), s]));
  await Promise.all(
    orderedStopIds.map((id, idx) => {
      const stop = stopMap.get(id);
      stop.order = idx;
      return stop.save();
    })
  );

  const updated = await Stop.find({ trip: tripId }).sort({ order: 1 });
  return updated.map(serializeStop);
}
