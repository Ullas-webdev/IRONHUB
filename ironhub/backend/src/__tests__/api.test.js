/**
 * IronHub Backend Test Suite
 * Run: npm test
 *
 * Tests: Auth, Members, Trainers, Workouts, Payments, Attendance
 */

const request = require('supertest');

// ── Mock DB before loading app ────────────────────────────────
jest.mock('../src/config/db', () => {
  const mockQuery = jest.fn();
  return { query: mockQuery, pool: { end: jest.fn() } };
});

const db  = require('../src/config/db');
const app = require('../server-test'); // thin test export (see below)

// ── Helpers ───────────────────────────────────────────────────
const adminToken   = 'admin_token_placeholder';
const trainerToken = 'trainer_token_placeholder';
const memberToken  = 'member_token_placeholder';

// Mock JWT verify
jest.mock('jsonwebtoken', () => ({
  sign:   jest.fn(() => 'mock_token'),
  verify: jest.fn((token) => {
    if (token === 'admin_token_placeholder')   return { id: 'admin-uuid',   role: 'admin',   email: 'admin@test.com' };
    if (token === 'trainer_token_placeholder') return { id: 'trainer-uuid', role: 'trainer', email: 'trainer@test.com' };
    if (token === 'member_token_placeholder')  return { id: 'member-uuid',  role: 'member',  email: 'member@test.com' };
    throw new Error('invalid token');
  }),
}));

// Mock bcrypt
jest.mock('bcrypt', () => ({
  hash:    jest.fn(() => Promise.resolve('$hashed')),
  compare: jest.fn(() => Promise.resolve(true)),
}));

// ─────────────────────────────────────────────────────────────
// AUTH TESTS
// ─────────────────────────────────────────────────────────────
describe('POST /api/auth/register', () => {
  beforeEach(() => db.query.mockReset());

  it('registers a new member', async () => {
    db.query
      .mockResolvedValueOnce({ rows: [] })              // no duplicate
      .mockResolvedValueOnce({ rows: [{ id: 'new-uuid', email: 'test@test.com', role: 'member' }] }) // insert user
      .mockResolvedValueOnce({ rows: [] });             // insert member

    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'test@test.com', password: 'Test1234!', firstName: 'Test', lastName: 'User', role: 'member' });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.token).toBe('mock_token');
  });

  it('rejects duplicate email', async () => {
    db.query.mockResolvedValueOnce({ rows: [{ id: 'existing' }] });

    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'dupe@test.com', password: 'Test1234!', firstName: 'A', lastName: 'B', role: 'member' });

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
  });

  it('rejects missing firstName', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'a@b.com', password: 'Test1234!', lastName: 'B' });
    expect(res.status).toBe(400);
  });
});

describe('POST /api/auth/login', () => {
  beforeEach(() => db.query.mockReset());

  it('logs in with valid credentials', async () => {
    db.query
      .mockResolvedValueOnce({ rows: [{ id: 'u1', email: 'a@b.com', role: 'member', password: '$hashed' }] })
      .mockResolvedValueOnce({ rows: [{ id: 'm1', first_name: 'Alex', last_name: 'R' }] });

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'a@b.com', password: 'pass' });

    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  it('rejects wrong credentials', async () => {
    const bcrypt = require('bcrypt');
    bcrypt.compare.mockResolvedValueOnce(false);
    db.query.mockResolvedValueOnce({ rows: [{ id: 'u1', password: '$hashed' }] });

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'a@b.com', password: 'wrong' });

    expect(res.status).toBe(401);
  });

  it('rejects non-existent user', async () => {
    db.query.mockResolvedValueOnce({ rows: [] });

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nobody@test.com', password: 'pass' });

    expect(res.status).toBe(401);
  });
});

// ─────────────────────────────────────────────────────────────
// MEMBERS TESTS
// ─────────────────────────────────────────────────────────────
describe('GET /api/members', () => {
  beforeEach(() => db.query.mockReset());

  it('returns all members for admin', async () => {
    db.query.mockResolvedValueOnce({ rows: [
      { id: 'm1', first_name: 'Alex', last_name: 'R', plan_name: 'Elite', membership_status: 'active' },
      { id: 'm2', first_name: 'Jordan', last_name: 'L', plan_name: 'Basic', membership_status: 'active' },
    ]});

    const res = await request(app)
      .get('/api/members')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(2);
  });

  it('denies access for member role', async () => {
    const res = await request(app)
      .get('/api/members')
      .set('Authorization', `Bearer ${memberToken}`);

    expect(res.status).toBe(403);
  });

  it('denies unauthenticated requests', async () => {
    const res = await request(app).get('/api/members');
    expect(res.status).toBe(401);
  });
});

describe('GET /api/members/me', () => {
  it('returns current member profile', async () => {
    db.query.mockResolvedValueOnce({ rows: [{
      id: 'm1', first_name: 'Alex', last_name: 'R', email: 'member@test.com'
    }]});

    const res = await request(app)
      .get('/api/members/me')
      .set('Authorization', `Bearer ${memberToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.first_name).toBe('Alex');
  });
});

// ─────────────────────────────────────────────────────────────
// ATTENDANCE TESTS
// ─────────────────────────────────────────────────────────────
describe('POST /api/attendance/checkin', () => {
  beforeEach(() => db.query.mockReset());

  it('checks in a member', async () => {
    db.query
      .mockResolvedValueOnce({ rows: [] })                         // no existing today
      .mockResolvedValueOnce({ rows: [{ id: 'att1', member_id: 'm1', check_in: new Date() }] });

    const res = await request(app)
      .post('/api/attendance/checkin')
      .set('Authorization', `Bearer ${memberToken}`)
      .send({ memberId: 'm1' });

    expect(res.status).toBe(201);
    expect(res.body.data.id).toBe('att1');
  });

  it('prevents duplicate check-in same day', async () => {
    db.query.mockResolvedValueOnce({ rows: [{ id: 'existing' }] });

    const res = await request(app)
      .post('/api/attendance/checkin')
      .set('Authorization', `Bearer ${memberToken}`)
      .send({ memberId: 'm1' });

    expect(res.status).toBe(409);
  });
});

describe('GET /api/attendance/today', () => {
  it('returns today\'s check-ins for admin', async () => {
    db.query.mockResolvedValueOnce({ rows: [
      { id: 'a1', first_name: 'Alex', check_in: new Date() },
      { id: 'a2', first_name: 'Jordan', check_in: new Date() },
    ]});

    const res = await request(app)
      .get('/api/attendance/today')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.count).toBe(2);
  });
});

// ─────────────────────────────────────────────────────────────
// PAYMENTS TESTS
// ─────────────────────────────────────────────────────────────
describe('GET /api/payments/summary', () => {
  it('returns payment summary for admin', async () => {
    db.query.mockResolvedValueOnce({ rows: [{
      collected: '1800.00', pending: '360.00', overdue: '120.00',
      paid_count: 15, pending_count: 3, overdue_count: 1,
    }]});

    const res = await request(app)
      .get('/api/payments/summary')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(parseFloat(res.body.data.collected)).toBe(1800);
  });
});

describe('PUT /api/payments/:id/pay', () => {
  it('marks a payment as paid', async () => {
    db.query.mockResolvedValueOnce({ rows: [{ id: 'p1', status: 'paid', method: 'card', paid_at: new Date() }] });

    const res = await request(app)
      .put('/api/payments/p1/pay')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ method: 'card' });

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('paid');
  });

  it('returns 403 for non-admin', async () => {
    const res = await request(app)
      .put('/api/payments/p1/pay')
      .set('Authorization', `Bearer ${memberToken}`)
      .send({ method: 'cash' });

    expect(res.status).toBe(403);
  });
});

// ─────────────────────────────────────────────────────────────
// HEALTH CHECK
// ─────────────────────────────────────────────────────────────
describe('GET /api/health', () => {
  it('returns ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});
