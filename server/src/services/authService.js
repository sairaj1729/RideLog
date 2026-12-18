import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { Trip } from '../models/Trip.js';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

const BCRYPT_ROUNDS = env.nodeEnv === 'test' ? 6 : 10;

export function signAuthToken(userId) {
  return jwt.sign({ sub: userId.toString() }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn
  });
}

export function getAuthCookieOptions() {
  return {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.cookieSecure ? 'none' : 'lax',
    maxAge: 24 * 60 * 60 * 1000, // 1 day
    path: '/'
  };
}

export async function registerUser({ name, email, password }) {
  const normalizedEmail = email.trim().toLowerCase();
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    throw ApiError.conflict('DUPLICATE_RESOURCE', 'An account with this email already exists.');
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    passwordHash
  });

  // Link any existing guest participant records with matching email
  await Trip.updateMany(
    {
      participants: {
        $elemMatch: { email: normalizedEmail, user: null }
      }
    },
    {
      $set: {
        'participants.$[elem].user': user._id,
        'participants.$[elem].role': 'member'
      }
    },
    {
      arrayFilters: [{ 'elem.email': normalizedEmail, 'elem.user': null }]
    }
  );

  const token = signAuthToken(user._id);
  return { user, token };
}

export async function loginUser({ email, password }) {
  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');

  if (!user) {
    throw ApiError.unauthorized('INVALID_CREDENTIALS', 'Invalid email or password.');
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    throw ApiError.unauthorized('INVALID_CREDENTIALS', 'Invalid email or password.');
  }

  const token = signAuthToken(user._id);
  return { user, token };
}

export async function updateUserProfile(userId, { name }) {
  const user = await User.findByIdAndUpdate(
    userId,
    { name: name.trim() },
    { new: true, runValidators: true }
  );
  if (!user) {
    throw ApiError.notFound('User not found.');
  }
  return user;
}
