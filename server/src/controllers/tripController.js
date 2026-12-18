import * as tripService from '../services/tripService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getDashboardSummary = asyncHandler(async (req, res) => {
  const data = await tripService.getDashboardSummary(req.user._id);
  res.status(200).json({ success: true, data });
});

export const listTrips = asyncHandler(async (req, res) => {
  const data = await tripService.listTrips(req.user._id, req.query);
  res.status(200).json({ success: true, data });
});

export const createTrip = asyncHandler(async (req, res) => {
  const trip = await tripService.createTrip(req.user, req.body);
  res.status(201).json({
    success: true,
    data: { trip },
    message: 'Trip created successfully.'
  });
});

export const getTrip = asyncHandler(async (req, res) => {
  const trip = await tripService.getTripDetails(req.trip);
  res.status(200).json({ success: true, data: { trip } });
});

export const updateTrip = asyncHandler(async (req, res) => {
  const trip = await tripService.updateTrip(req.trip, req.body);
  res.status(200).json({
    success: true,
    data: { trip },
    message: 'Trip updated successfully.'
  });
});

export const deleteTrip = asyncHandler(async (req, res) => {
  await tripService.deleteTrip(req.trip);
  res.status(200).json({
    success: true,
    data: null,
    message: 'Trip deleted successfully.'
  });
});

export const addParticipant = asyncHandler(async (req, res) => {
  const trip = await tripService.addParticipant(req.trip, req.body);
  res.status(201).json({
    success: true,
    data: { trip },
    message: 'Participant added successfully.'
  });
});

export const removeParticipant = asyncHandler(async (req, res) => {
  const trip = await tripService.removeParticipant(req.trip, req.params.participantId);
  res.status(200).json({
    success: true,
    data: { trip },
    message: 'Participant removed successfully.'
  });
});
