import request from 'supertest';
import { createApp } from '../src/app';

describe('CORS', () => {
  const original = process.env.CLIENT_ORIGIN;
  afterEach(() => {
    if (original === undefined) delete process.env.CLIENT_ORIGIN;
    else process.env.CLIENT_ORIGIN = original;
  });

  const allowedOrigin = async (origin: string) =>
    (await request(createApp()).get('/api/health').set('Origin', origin)).headers['access-control-allow-origin'];

  it('allows every origin in a comma-separated CLIENT_ORIGIN', async () => {
    process.env.CLIENT_ORIGIN = 'https://seatwise-booking.vercel.app, https://old-name.vercel.app/';

    expect(await allowedOrigin('https://seatwise-booking.vercel.app')).toBe('https://seatwise-booking.vercel.app');
    expect(await allowedOrigin('https://old-name.vercel.app')).toBe('https://old-name.vercel.app');
  });

  it('does not allow other origins', async () => {
    process.env.CLIENT_ORIGIN = 'https://seatwise-booking.vercel.app';

    expect(await allowedOrigin('https://evil.example.com')).toBeUndefined();
  });

  it('allows the local frontend when CLIENT_ORIGIN is not set', async () => {
    delete process.env.CLIENT_ORIGIN;

    expect(await allowedOrigin('http://localhost:5173')).toBe('http://localhost:5173');
  });
});
