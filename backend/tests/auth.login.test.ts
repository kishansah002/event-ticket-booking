import request from 'supertest';
import jwt from 'jsonwebtoken';
import { createApp } from '../src/app';

const app = createApp();
const credentials = { email: 'asha@example.com', password: 'secret123' };

beforeEach(async () => {
  await request(app).post('/api/auth/register').send({ name: 'Asha Rao', ...credentials });
});

describe('POST /api/auth/login', () => {
  it('returns a token and the user for correct credentials', async () => {
    const res = await request(app).post('/api/auth/login').send(credentials);

    expect(res.status).toBe(200);
    expect(res.body.user).toMatchObject({ email: 'asha@example.com', role: 'user' });
    expect(res.body.token).toEqual(expect.any(String));
  });

  it('accepts the email in any letter case', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ ...credentials, email: 'ASHA@example.com' });

    expect(res.status).toBe(200);
  });

  it('rejects a wrong password without saying which part was wrong', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ ...credentials, password: 'wrong-password' });

    expect(res.status).toBe(401);
    expect(res.body.error).toBe('Invalid email or password');
  });

  it('rejects an unknown email with the same message', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ ...credentials, email: 'nobody@example.com' });

    expect(res.status).toBe(401);
    expect(res.body.error).toBe('Invalid email or password');
  });

  it('rejects a request with missing fields', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: credentials.email });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Validation failed');
  });
});

describe('GET /api/auth/me (token authentication)', () => {
  it('returns the current user for a valid token', async () => {
    const login = await request(app).post('/api/auth/login').send(credentials);
    const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${login.body.token}`);

    expect(res.status).toBe(200);
    expect(res.body.user).toMatchObject({ email: 'asha@example.com', role: 'user' });
  });

  it('rejects a request without a token', async () => {
    const res = await request(app).get('/api/auth/me');

    expect(res.status).toBe(401);
    expect(res.body.error).toBe('Authentication required');
  });

  it('rejects a malformed or tampered token', async () => {
    const res = await request(app).get('/api/auth/me').set('Authorization', 'Bearer not.a.token');

    expect(res.status).toBe(401);
    expect(res.body.error).toBe('Invalid or expired token');
  });

  it('rejects an expired token', async () => {
    const login = await request(app).post('/api/auth/login').send(credentials);
    const expired = jwt.sign({ sub: login.body.user.id, role: 'user' }, process.env.JWT_SECRET!, { expiresIn: -10 });
    const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${expired}`);

    expect(res.status).toBe(401);
    expect(res.body.error).toBe('Invalid or expired token');
  });

  it('rejects a valid token whose user no longer exists', async () => {
    const ghost = jwt.sign({ sub: '64b000000000000000000000', role: 'user' }, process.env.JWT_SECRET!);
    const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${ghost}`);

    expect(res.status).toBe(401);
  });
});
