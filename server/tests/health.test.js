import { describe, it, expect, beforeAll, afterAll } from '@jest/globals';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { connectDB, disconnectDB } from '../src/config/db.js';

const app = createApp();

describe('Health endpoint', () => {
  beforeAll(async () => {
    await connectDB('mongodb://127.0.0.1:27017/ridelog_test');
  });

  afterAll(async () => {
    await disconnectDB();
  });

  it('GET /api/v1/health returns ok and connected db', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('ok');
    expect(res.body.data.database).toBe('connected');
  });

  it('GET /api/v1/unknown returns 404 standard error envelope', async () => {
    const res = await request(app).get('/api/v1/unknown');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });
});
