const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_secret';
const app = require('../src/app');

let mongod;
let token;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
});

const auth = () => ({ Authorization: `Bearer ${token}` });

describe('Auth', () => {
  test('rejects a short password', async () => {
    const res = await request(app).post('/api/auth/register').send({ name: 'Isha', email: 'isha@test.com', password: '123' });
    expect(res.status).toBe(400);
    expect(res.body.details[0].field).toBe('password');
  });

  test('registers and returns a token without the password', async () => {
    const res = await request(app).post('/api/auth/register').send({ name: 'Isha', email: 'isha@test.com', password: 'secret123' });
    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.password).toBeUndefined();
    token = res.body.token;
  });

  test('blocks a duplicate email', async () => {
    const res = await request(app).post('/api/auth/register').send({ name: 'X', email: 'ISHA@test.com', password: 'secret123' });
    expect(res.status).toBe(409);
  });

  test('rejects a wrong password', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'isha@test.com', password: 'wrongpass' });
    expect(res.status).toBe(401);
  });

  test('logs in and reads /me', async () => {
    const login = await request(app).post('/api/auth/login').send({ email: 'isha@test.com', password: 'secret123' });
    expect(login.status).toBe(200);
    const me = await request(app).get('/api/auth/me').set({ Authorization: `Bearer ${login.body.token}` });
    expect(me.body.user.email).toBe('isha@test.com');
  });
});

describe('Applications', () => {
  let id;

  test('requires a token', async () => {
    const res = await request(app).get('/api/applications');
    expect(res.status).toBe(401);
  });

  test('validates required fields', async () => {
    const res = await request(app).post('/api/applications').set(auth()).send({ status: 'Applied' });
    expect(res.status).toBe(400);
    const fields = res.body.details.map((d) => d.field);
    expect(fields).toEqual(expect.arrayContaining(['company', 'role']));
  });

  test('rejects an unknown status', async () => {
    const res = await request(app).post('/api/applications').set(auth()).send({ company: 'A', role: 'B', status: 'Maybe' });
    expect(res.status).toBe(400);
  });

  test('creates an application and saves it in MongoDB', async () => {
    const res = await request(app).post('/api/applications').set(auth())
      .send({ company: 'Frigga Cloud', role: 'Software Developer Intern', stipend: 45000, location: 'Bengaluru' });
    expect(res.status).toBe(201);
    id = res.body._id;
    const inDb = await mongoose.model('Application').findById(id);
    expect(inDb.company).toBe('Frigga Cloud');
    expect(inDb.status).toBe('Applied');
  });

  test('updates status', async () => {
    const res = await request(app).patch(`/api/applications/${id}`).set(auth()).send({ status: 'Interview' });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('Interview');
  });

  test('filters, searches and counts stats', async () => {
    await request(app).post('/api/applications').set(auth()).send({ company: 'IBM Research', role: 'Research Intern' });
    const filtered = await request(app).get('/api/applications?status=Interview').set(auth());
    expect(filtered.body.total).toBe(1);
    const searched = await request(app).get('/api/applications?search=ibm').set(auth());
    expect(searched.body.items[0].company).toBe('IBM Research');
    const stats = await request(app).get('/api/applications/stats').set(auth());
    expect(stats.body.total).toBe(2);
    expect(stats.body.byStatus.Interview).toBe(1);
  });

  test("another user cannot see or delete Isha's application", async () => {
    const other = await request(app).post('/api/auth/register').send({ name: 'Ravi', email: 'ravi@test.com', password: 'secret123' });
    const h = { Authorization: `Bearer ${other.body.token}` };
    expect((await request(app).get(`/api/applications/${id}`).set(h)).status).toBe(404);
    expect((await request(app).delete(`/api/applications/${id}`).set(h)).status).toBe(404);
  });

  test('returns 400 for a malformed id', async () => {
    const res = await request(app).get('/api/applications/not-an-id').set(auth());
    expect(res.status).toBe(400);
  });

  test('deletes an application', async () => {
    const del = await request(app).delete(`/api/applications/${id}`).set(auth());
    expect(del.status).toBe(204);
    const get = await request(app).get(`/api/applications/${id}`).set(auth());
    expect(get.status).toBe(404);
  });
});
