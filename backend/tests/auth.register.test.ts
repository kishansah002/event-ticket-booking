import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from '../src/app';

const app = createApp();
const validUser = { name: 'Asha Rao', email: 'asha@example.com', password: 'secret123' };

describe('POST /api/auth/register', () => {
  it('creates a user and returns a token with the public profile', async () => {
    const res = await request(app).post('/api/auth/register').send(validUser);

    expect(res.status).toBe(201);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).toEqual({
      id: expect.any(String),
      name: 'Asha Rao',
      email: 'asha@example.com',
      role: 'user',
    });
  });

  it('never returns or stores the plain-text password', async () => {
    const res = await request(app).post('/api/auth/register').send(validUser);

    expect(res.body.user.password).toBeUndefined();
    const stored = await mongoose.connection.db!.collection('users').findOne({ email: validUser.email });
    expect(stored?.passwordHash).toEqual(expect.any(String));
    expect(stored?.passwordHash).not.toBe(validUser.password);
  });

  it('stores the email in lower case so sign-in is case-insensitive', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...validUser, email: 'Asha@Example.COM' });

    expect(res.status).toBe(201);
    expect(res.body.user.email).toBe('asha@example.com');
  });

  it('always creates a normal user, even if the request asks for admin', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...validUser, role: 'admin' });

    expect(res.status).toBe(201);
    expect(res.body.user.role).toBe('user');
  });

  it('rejects an email that is already registered', async () => {
    await request(app).post('/api/auth/register').send(validUser);
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...validUser, email: 'ASHA@example.com' });

    expect(res.status).toBe(409);
    expect(res.body.error).toBe('An account with this email already exists');
  });

  it.each([
    ['missing name', { ...validUser, name: '' }, 'name'],
    ['invalid email', { ...validUser, email: 'not-an-email' }, 'email'],
    ['short password', { ...validUser, password: '123' }, 'password'],
  ])('rejects %s with a validation error', async (_label, body, field) => {
    const res = await request(app).post('/api/auth/register').send(body);

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Validation failed');
    expect(res.body.details).toEqual(
      expect.arrayContaining([expect.objectContaining({ field })]),
    );
  });
});
