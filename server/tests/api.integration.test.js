import { describe, it, expect, beforeAll, afterAll, beforeEach } from '@jest/globals';
import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from '../src/app.js';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { User } from '../src/models/User.js';
import { Trip } from '../src/models/Trip.js';
import { Expense } from '../src/models/Expense.js';
import { Stop } from '../src/models/Stop.js';

const app = createApp();

describe('RideLog API Integration Tests', () => {
  beforeAll(async () => {
    await connectDB('mongodb://127.0.0.1:27017/ridelog_test');
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await disconnectDB();
  });

  beforeEach(async () => {
    await Promise.all([
      User.deleteMany({}),
      Trip.deleteMany({}),
      Expense.deleteMany({}),
      Stop.deleteMany({})
    ]);
  });

  async function registerAndAgent(name, email, password = 'Password123') {
    const agent = request.agent(app);
    const res = await agent
      .post('/api/v1/auth/register')
      .send({ name, email, password });
    return { agent, res };
  }

  describe('Authentication', () => {
    it('registers, gets /me, logs out, logs back in, and rejects duplicates/bad creds', async () => {
      const { agent, res: regRes } = await registerAndAgent('Gaurav', 'gaurav@example.com');
      expect(regRes.status).toBe(201);
      expect(regRes.body.data.user.email).toBe('gaurav@example.com');
      expect(regRes.body.data.user.passwordHash).toBeUndefined();

      // Duplicate email
      const dupRes = await request(app)
        .post('/api/v1/auth/register')
        .send({ name: 'Gaurav 2', email: 'gaurav@example.com', password: 'Password123' });
      expect(dupRes.status).toBe(409);

      // Weak password
      const weakRes = await request(app)
        .post('/api/v1/auth/register')
        .send({ name: 'Test', email: 't@example.com', password: '123' });
      expect(weakRes.status).toBe(400);

      // /me works with cookie
      const meRes = await agent.get('/api/v1/auth/me');
      expect(meRes.status).toBe(200);
      expect(meRes.body.data.user.name).toBe('Gaurav');

      // Logout clears cookie
      const logoutRes = await agent.post('/api/v1/auth/logout');
      expect(logoutRes.status).toBe(200);

      const meAfterLogout = await agent.get('/api/v1/auth/me');
      expect(meAfterLogout.status).toBe(401);

      // Invalid credentials
      const badLogin = await agent
        .post('/api/v1/auth/login')
        .send({ email: 'gaurav@example.com', password: 'WrongPassword1' });
      expect(badLogin.status).toBe(401);

      // Valid login
      const goodLogin = await agent
        .post('/api/v1/auth/login')
        .send({ email: 'gaurav@example.com', password: 'Password123' });
      expect(goodLogin.status).toBe(200);
    });
  });

  describe('Trips, Participants, Expenses, Settlements & Authorization', () => {
    it('enforces full lifecycle, permissions, and exact settlement math', async () => {
      const { agent: gauravAgent } = await registerAndAgent('Gaurav', 'gaurav@example.com');
      const { agent: rahulAgent } = await registerAndAgent('Rahul', 'rahul@example.com');
      const { agent: outsiderAgent } = await registerAndAgent('Outsider', 'outsider@example.com');

      // Create trip with invalid date range -> 400
      const badDateRes = await gauravAgent.post('/api/v1/trips').send({
        title: 'Konkan Trip',
        destination: 'Ratnagiri',
        startDate: '2027-01-17',
        endDate: '2027-01-15'
      });
      expect(badDateRes.status).toBe(400);

      // Create valid trip with Rahul (registered), Sairaj (guest), Aman (guest)
      const createRes = await gauravAgent.post('/api/v1/trips').send({
        title: 'Konkan Road Trip',
        destination: 'Ratnagiri',
        description: 'Weekend drive',
        startDate: '2027-01-15',
        endDate: '2027-01-17',
        participants: [
          { name: 'Rahul', email: 'rahul@example.com' },
          { name: 'Sairaj', email: null },
          { name: 'Aman', email: null }
        ]
      });
      expect(createRes.status).toBe(201);
      const trip = createRes.body.data.trip;
      expect(trip.participants).toHaveLength(4);

      const pGaurav = trip.participants.find((p) => p.name === 'Gaurav');
      const pRahul = trip.participants.find((p) => p.name === 'Rahul');
      const pSairaj = trip.participants.find((p) => p.name === 'Sairaj');
      const pAman = trip.participants.find((p) => p.name === 'Aman');
      const allIds = [pGaurav.id, pRahul.id, pSairaj.id, pAman.id];

      // Outsider cannot view trip -> 403
      const outsiderGet = await outsiderAgent.get(`/api/v1/trips/${trip.id}`);
      expect(outsiderGet.status).toBe(403);

      // Unknown trip -> 404
      const unknownId = new mongoose.Types.ObjectId().toString();
      const missingGet = await gauravAgent.get(`/api/v1/trips/${unknownId}`);
      expect(missingGet.status).toBe(404);

      // Non-owner member (Rahul) cannot update trip or add participants
      const rahulPatch = await rahulAgent
        .patch(`/api/v1/trips/${trip.id}`)
        .send({ title: 'Hacked Title' });
      expect(rahulPatch.status).toBe(403);

      const rahulAddPart = await rahulAgent
        .post(`/api/v1/trips/${trip.id}/participants`)
        .send({ name: 'Extra' });
      expect(rahulAddPart.status).toBe(403);

      // Duplicate participant email rejected
      const dupPart = await gauravAgent
        .post(`/api/v1/trips/${trip.id}/participants`)
        .send({ name: 'Rahul Duplicate', email: 'rahul@example.com' });
      expect(dupPart.status).toBe(409);

      // Add expenses matching worked example:
      // Gaurav 4000, Rahul 2000 (created by Rahul), Sairaj 1000
      const exp1 = await gauravAgent.post(`/api/v1/trips/${trip.id}/expenses`).send({
        title: 'Villa Stay',
        amount: 4000,
        category: 'stay',
        paidBy: pGaurav.id,
        splitAmong: allIds
      });
      expect(exp1.status).toBe(201);

      const exp2 = await rahulAgent.post(`/api/v1/trips/${trip.id}/expenses`).send({
        title: 'Highway Fuel',
        amount: 2000,
        category: 'fuel',
        paidBy: pRahul.id,
        splitAmong: allIds
      });
      expect(exp2.status).toBe(201);

      const exp3 = await gauravAgent.post(`/api/v1/trips/${trip.id}/expenses`).send({
        title: 'Seafood Dinner',
        amount: 1000,
        category: 'food',
        paidBy: pSairaj.id,
        splitAmong: allIds
      });
      expect(exp3.status).toBe(201);

      // Rahul cannot delete Gaurav's expense -> 403
      const rahulDelGauravExp = await rahulAgent.delete(
        `/api/v1/trips/${trip.id}/expenses/${exp1.body.data.expense.id}`
      );
      expect(rahulDelGauravExp.status).toBe(403);

      // Invalid expense validations: zero, negative, >2 decimals, invalid category, bad payer/split
      for (const badAmount of [0, -100, '10.123']) {
        const badRes = await gauravAgent.post(`/api/v1/trips/${trip.id}/expenses`).send({
          title: 'Bad Expense',
          amount: badAmount,
          category: 'food',
          paidBy: pGaurav.id,
          splitAmong: allIds
        });
        expect(badRes.status).toBe(400);
      }

      const badCatRes = await gauravAgent.post(`/api/v1/trips/${trip.id}/expenses`).send({
        title: 'Bad Category',
        amount: 100,
        category: 'invalid_cat',
        paidBy: pGaurav.id,
        splitAmong: allIds
      });
      expect(badCatRes.status).toBe(400);

      const fakePartId = new mongoose.Types.ObjectId().toString();
      const badPayerRes = await gauravAgent.post(`/api/v1/trips/${trip.id}/expenses`).send({
        title: 'Bad Payer',
        amount: 100,
        category: 'food',
        paidBy: fakePartId,
        splitAmong: allIds
      });
      expect(badPayerRes.status).toBe(400);

      const badSplitRes = await gauravAgent.post(`/api/v1/trips/${trip.id}/expenses`).send({
        title: 'Bad Split',
        amount: 100,
        category: 'food',
        paidBy: pGaurav.id,
        splitAmong: [fakePartId]
      });
      expect(badSplitRes.status).toBe(400);

      // Rahul (creator) can edit his own expense, and summary recalculates
      const rahulEditOwn = await rahulAgent
        .patch(`/api/v1/trips/${trip.id}/expenses/${exp2.body.data.expense.id}`)
        .send({ amount: 2500 });
      expect(rahulEditOwn.status).toBe(200);
      const updatedSummary = await gauravAgent.get(`/api/v1/trips/${trip.id}/summary`);
      expect(updatedSummary.body.data.totalSpendPaise).toBe(750000);

      // Restore exp2 back to 2000 for worked example check
      await rahulAgent
        .patch(`/api/v1/trips/${trip.id}/expenses/${exp2.body.data.expense.id}`)
        .send({ amount: 2000 });

      // Cannot remove participant referenced in expense -> 409
      const removeRefPart = await gauravAgent.delete(
        `/api/v1/trips/${trip.id}/participants/${pAman.id}`
      );
      expect(removeRefPart.status).toBe(409);

      // Summary & Settlements match worked example
      const summaryRes = await rahulAgent.get(`/api/v1/trips/${trip.id}/summary`);
      expect(summaryRes.status).toBe(200);
      expect(summaryRes.body.data.totalSpendPaise).toBe(700000);

      const settRes = await rahulAgent.get(`/api/v1/trips/${trip.id}/settlements`);
      expect(settRes.status).toBe(200);
      expect(settRes.body.data.transfers).toHaveLength(3);
      expect(settRes.body.data.transfers[0]).toMatchObject({
        fromName: 'Aman',
        toName: 'Gaurav',
        amountPaise: 175000
      });

      // Outsider cannot access settlements -> 403
      const outsiderSett = await outsiderAgent.get(`/api/v1/trips/${trip.id}/settlements`);
      expect(outsiderSett.status).toBe(403);

      // Stops CRUD & Reorder
      const stop1 = await gauravAgent.post(`/api/v1/trips/${trip.id}/stops`).send({
        name: 'Pune Express Toll'
      });
      const stop2 = await gauravAgent.post(`/api/v1/trips/${trip.id}/stops`).send({
        name: 'Ratnagiri Beach'
      });
      expect(stop1.status).toBe(201);
      expect(stop2.status).toBe(201);

      const reorderRes = await gauravAgent
        .patch(`/api/v1/trips/${trip.id}/stops/reorder`)
        .send({ orderedStopIds: [stop2.body.data.stop.id, stop1.body.data.stop.id] });
      expect(reorderRes.status).toBe(200);
      expect(reorderRes.body.data.stops[0].name).toBe('Ratnagiri Beach');

      // Delete trip cascades
      const delTrip = await gauravAgent.delete(`/api/v1/trips/${trip.id}`);
      expect(delTrip.status).toBe(200);
      expect(await Expense.countDocuments({ trip: trip.id })).toBe(0);
      expect(await Stop.countDocuments({ trip: trip.id })).toBe(0);
    });
  });
});
