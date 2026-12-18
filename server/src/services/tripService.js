import mongoose from 'mongoose';
import { Trip } from '../models/Trip.js';
import { Expense } from '../models/Expense.js';
import { Stop } from '../models/Stop.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function serializeTrip(tripDoc, totalSpendPaise = 0) {
  const obj = tripDoc.toObject ? tripDoc.toObject() : tripDoc;
  return {
    id: obj._id.toString(),
    owner: obj.owner.toString(),
    title: obj.title,
    destination: obj.destination,
    description: obj.description || '',
    startDate: obj.startDate,
    endDate: obj.endDate,
    status: obj.status,
    participants: (obj.participants || []).map((p) => ({
      id: p._id.toString(),
      user: p.user ? p.user.toString() : null,
      name: p.name,
      email: p.email ?? null,
      role: p.role,
      addedAt: p.addedAt
    })),
    totalSpendPaise,
    createdAt: obj.createdAt,
    updatedAt: obj.updatedAt
  };
}

export async function createTrip(ownerUser, data) {
  const participants = [
    {
      user: ownerUser._id,
      name: ownerUser.name,
      email: ownerUser.email.toLowerCase(),
      role: 'owner'
    }
  ];

  const seenEmails = new Set([ownerUser.email.toLowerCase()]);

  for (const p of data.participants || []) {
    const email = p.email ? p.email.trim().toLowerCase() : null;
    if (email) {
      if (seenEmails.has(email)) {
        throw ApiError.conflict(
          'DUPLICATE_RESOURCE',
          `Duplicate participant email: ${email}`
        );
      }
      seenEmails.add(email);
    }

    let linkedUser = null;
    let role = 'guest';
    if (email) {
      const existingUser = await User.findOne({ email }).select('_id');
      if (existingUser) {
        linkedUser = existingUser._id;
        role = 'member';
      }
    }

    participants.push({
      user: linkedUser,
      name: p.name.trim(),
      email,
      role
    });
  }

  const trip = await Trip.create({
    owner: ownerUser._id,
    title: data.title,
    destination: data.destination,
    description: data.description || '',
    startDate: new Date(data.startDate),
    endDate: new Date(data.endDate),
    status: data.status || 'planned',
    participants
  });

  if (data.firstStop && data.firstStop.name) {
    await Stop.create({
      trip: trip._id,
      name: data.firstStop.name.trim(),
      address: data.firstStop.address?.trim() || null,
      notes: data.firstStop.notes?.trim() || null,
      arrivalAt: data.firstStop.arrivalAt ? new Date(data.firstStop.arrivalAt) : null,
      order: 0
    });
  }

  return serializeTrip(trip, 0);
}

async function getSpendByTripIds(tripIds) {
  if (tripIds.length === 0) return new Map();
  const rows = await Expense.aggregate([
    { $match: { trip: { $in: tripIds } } },
    { $group: { _id: '$trip', totalSpendPaise: { $sum: '$amountPaise' } } }
  ]);
  const map = new Map();
  for (const r of rows) {
    map.set(r._id.toString(), r.totalSpendPaise);
  }
  return map;
}

export async function listTrips(userId, { status, search, page, limit }) {
  const filter = {
    $or: [{ owner: userId }, { 'participants.user': userId }]
  };

  if (status) {
    filter.status = status;
  }

  if (search) {
    const regex = new RegExp(escapeRegex(search), 'i');
    filter.$and = [{ $or: [{ title: regex }, { destination: regex }] }];
  }

  const skip = (page - 1) * limit;
  const [trips, total] = await Promise.all([
    Trip.find(filter)
      .sort({ startDate: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Trip.countDocuments(filter)
  ]);

  const spendMap = await getSpendByTripIds(trips.map((t) => t._id));
  const items = trips.map((t) => serializeTrip(t, spendMap.get(t._id.toString()) || 0));

  return {
    trips: items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1
    }
  };
}

export async function getTripDetails(trip) {
  const spendMap = await getSpendByTripIds([trip._id]);
  return serializeTrip(trip, spendMap.get(trip._id.toString()) || 0);
}

export async function updateTrip(trip, data) {
  const nextStart = data.startDate ? new Date(data.startDate) : trip.startDate;
  const nextEnd = data.endDate ? new Date(data.endDate) : trip.endDate;

  if (nextEnd < nextStart) {
    throw ApiError.badRequest('VALIDATION_ERROR', 'Please check the submitted fields.', [
      { field: 'endDate', message: 'End date cannot precede start date.' }
    ]);
  }

  if (data.title !== undefined) trip.title = data.title;
  if (data.destination !== undefined) trip.destination = data.destination;
  if (data.description !== undefined) trip.description = data.description;
  if (data.startDate !== undefined) trip.startDate = nextStart;
  if (data.endDate !== undefined) trip.endDate = nextEnd;
  if (data.status !== undefined) trip.status = data.status;

  await trip.save();
  const spendMap = await getSpendByTripIds([trip._id]);
  return serializeTrip(trip, spendMap.get(trip._id.toString()) || 0);
}

export async function deleteTrip(trip) {
  await Promise.all([
    Expense.deleteMany({ trip: trip._id }),
    Stop.deleteMany({ trip: trip._id })
  ]);
  await trip.deleteOne();
}

export async function addParticipant(trip, { name, email }) {
  const normalizedEmail = email ? email.trim().toLowerCase() : null;

  if (normalizedEmail) {
    const duplicate = trip.participants.some(
      (p) => p.email && p.email.toLowerCase() === normalizedEmail
    );
    if (duplicate) {
      throw ApiError.conflict(
        'DUPLICATE_RESOURCE',
        'A participant with this email is already in the trip.'
      );
    }
  }

  let linkedUser = null;
  let role = 'guest';
  if (normalizedEmail) {
    const existingUser = await User.findOne({ email: normalizedEmail }).select('_id');
    if (existingUser) {
      linkedUser = existingUser._id;
      role = 'member';
    }
  }

  trip.participants.push({
    user: linkedUser,
    name: name.trim(),
    email: normalizedEmail,
    role
  });

  await trip.save();
  const spendMap = await getSpendByTripIds([trip._id]);
  return serializeTrip(trip, spendMap.get(trip._id.toString()) || 0);
}

export async function removeParticipant(trip, participantId) {
  if (!mongoose.isValidObjectId(participantId)) {
    throw ApiError.badRequest('VALIDATION_ERROR', 'Invalid participant ID.', [
      { field: 'participantId', message: 'Invalid participant ID format.' }
    ]);
  }

  const participant = trip.participants.id(participantId);
  if (!participant) {
    throw ApiError.notFound('Participant not found in this trip.');
  }

  if (participant.role === 'owner' || (participant.user && participant.user.equals(trip.owner))) {
    throw ApiError.conflict(
      'CONFLICT',
      'Trip owner cannot be removed from the trip.'
    );
  }

  const isReferenced = await Expense.exists({
    trip: trip._id,
    $or: [{ paidBy: participant._id }, { splitAmong: participant._id }]
  });

  if (isReferenced) {
    throw ApiError.conflict(
      'CONFLICT',
      'Cannot remove participant because they are referenced in existing expenses.'
    );
  }

  trip.participants.pull({ _id: participant._id });
  await trip.save();

  const spendMap = await getSpendByTripIds([trip._id]);
  return serializeTrip(trip, spendMap.get(trip._id.toString()) || 0);
}

export async function getDashboardSummary(userId) {
  const accessibleTrips = await Trip.find({
    $or: [{ owner: userId }, { 'participants.user': userId }]
  }).sort({ startDate: -1, createdAt: -1 });

  let plannedTrips = 0;
  let ongoingTrips = 0;
  let completedTrips = 0;

  for (const t of accessibleTrips) {
    if (t.status === 'planned') plannedTrips++;
    else if (t.status === 'ongoing') ongoingTrips++;
    else if (t.status === 'completed') completedTrips++;
  }

  const tripIds = accessibleTrips.map((t) => t._id);
  const spendMap = await getSpendByTripIds(tripIds);

  let totalSpendPaise = 0;
  for (const amount of spendMap.values()) {
    totalSpendPaise += amount;
  }

  const recentTrips = accessibleTrips
    .slice(0, 6)
    .map((t) => serializeTrip(t, spendMap.get(t._id.toString()) || 0));

  return {
    plannedTrips,
    ongoingTrips,
    completedTrips,
    activeTrips: plannedTrips + ongoingTrips,
    totalTrips: accessibleTrips.length,
    totalSpendPaise,
    recentTrips
  };
}
