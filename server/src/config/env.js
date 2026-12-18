import dotenv from 'dotenv';

dotenv.config();

const requiredInProd = ['MONGODB_URI', 'JWT_SECRET', 'CLIENT_URL'];

if (process.env.NODE_ENV === 'production') {
  for (const key of requiredInProd) {
    if (!process.env[key]) {
      throw new Error(`Missing required environment variable: ${key}`);
    }
  }
}

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 5000,
  mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/ridelog',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  jwtSecret: process.env.JWT_SECRET || 'ridelog_test_secret_not_for_production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1d',
  cookieSecure: process.env.COOKIE_SECURE === 'true'
};
