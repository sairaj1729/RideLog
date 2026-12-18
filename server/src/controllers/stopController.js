import * as stopService from '../services/stopService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listStops = asyncHandler(async (req, res) => {
  const stops = await stopService.listStops(req.trip._id);
  res.status(200).json({ success: true, data: { stops } });
});

export const createStop = asyncHandler(async (req, res) => {
  const stop = await stopService.createStop(req.trip._id, req.body);
  res.status(201).json({
    success: true,
    data: { stop },
    message: 'Stop added successfully.'
  });
});

export const updateStop = asyncHandler(async (req, res) => {
  const stop = await stopService.updateStop(req.trip._id, req.params.stopId, req.body);
  res.status(200).json({
    success: true,
    data: { stop },
    message: 'Stop updated successfully.'
  });
});

export const deleteStop = asyncHandler(async (req, res) => {
  await stopService.deleteStop(req.trip._id, req.params.stopId);
  res.status(200).json({
    success: true,
    data: null,
    message: 'Stop deleted successfully.'
  });
});

export const reorderStops = asyncHandler(async (req, res) => {
  const stops = await stopService.reorderStops(req.trip._id, req.body.orderedStopIds);
  res.status(200).json({
    success: true,
    data: { stops },
    message: 'Stops reordered successfully.'
  });
});
