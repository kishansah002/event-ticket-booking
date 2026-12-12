import request from 'supertest';
import { createApp } from '../src/app';

describe('GET /api/health', () => {
  it('reports the API is up', async () => {
    const res = await request(createApp()).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  it('returns 404 JSON for unknown routes', async () => {
    const res = await request(createApp()).get('/api/nope');
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Route not found');
  });
});
