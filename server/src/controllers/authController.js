import {
  getAuthCookieOptions,
  loginUser,
  registerUser,
  updateUserProfile
} from '../services/authService.js';
import { AUTH_COOKIE_NAME } from '../middleware/authMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const register = asyncHandler(async (req, res) => {
  const { user, token } = await registerUser(req.body);
  res.cookie(AUTH_COOKIE_NAME, token, getAuthCookieOptions());
  res.status(201).json({
    success: true,
    data: { user: user.toSafeJSON() },
    message: 'Account created successfully.'
  });
});

export const login = asyncHandler(async (req, res) => {
  const { user, token } = await loginUser(req.body);
  res.cookie(AUTH_COOKIE_NAME, token, getAuthCookieOptions());
  res.status(200).json({
    success: true,
    data: { user: user.toSafeJSON() },
    message: 'Logged in successfully.'
  });
});

export const logout = asyncHandler(async (_req, res) => {
  const opts = getAuthCookieOptions();
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: opts.httpOnly,
    secure: opts.secure,
    sameSite: opts.sameSite,
    path: opts.path
  });
  res.status(200).json({
    success: true,
    data: null,
    message: 'Logged out successfully.'
  });
});

export const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: { user: req.user.toSafeJSON() }
  });
});

export const updateMe = asyncHandler(async (req, res) => {
  const user = await updateUserProfile(req.user._id, req.body);
  res.status(200).json({
    success: true,
    data: { user: user.toSafeJSON() },
    message: 'Profile updated successfully.'
  });
});
