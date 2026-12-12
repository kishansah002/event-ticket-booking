import request from 'supertest';
import { createApp } from '../src/app';
import { EventImageModel } from '../src/models/EventImage';
import { createUser, insertEvent } from './helpers';

const app = createApp();

// Smallest valid file headers are enough: the server checks the leading "magic" bytes.
const PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(64, 1)]);
const JPEG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(64, 2)]);
const WEBP = Buffer.concat([Buffer.from('RIFF'), Buffer.from([0, 0, 0, 0]), Buffer.from('WEBP'), Buffer.alloc(64, 3)]);

const upload = (id: string, body: Buffer, auth: Record<string, string>, type = 'image/png') =>
  request(app).put(`/api/events/${id}/image`).set(auth).set('Content-Type', type).send(body);

describe('PUT /api/events/:id/image (admin only)', () => {
  it('stores the image and returns the event with an image URL', async () => {
    const { auth } = await createUser('admin');
    const event = await insertEvent();

    const res = await upload(event.id, PNG, auth);

    expect(res.status).toBe(200);
    expect(res.body.event.id).toBe(event.id);
    expect(res.body.event.imageUrl).toMatch(new RegExp(`^/api/events/${event.id}/image\\?v=\\d+$`));
  });

  it.each([
    ['JPEG', JPEG, 'image/jpeg'],
    ['WebP', WEBP, 'image/webp'],
  ])('accepts %s images', async (_name, body, type) => {
    const { auth } = await createUser('admin');
    const event = await insertEvent();

    const res = await upload(event.id, body, auth, type);

    expect(res.status).toBe(200);
    const image = await request(app).get(`/api/events/${event.id}/image`);
    expect(image.headers['content-type']).toBe(type);
  });

  it('detects the real file type instead of trusting the Content-Type header', async () => {
    const { auth } = await createUser('admin');
    const event = await insertEvent();

    await upload(event.id, JPEG, auth, 'image/png');

    const image = await request(app).get(`/api/events/${event.id}/image`);
    expect(image.headers['content-type']).toBe('image/jpeg');
  });

  it('rejects files that are not JPEG, PNG or WebP images', async () => {
    const { auth } = await createUser('admin');
    const event = await insertEvent();

    const res = await upload(event.id, Buffer.from('<svg onload="alert(1)"></svg>'), auth);

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Image must be a JPEG, PNG or WebP file');
  });

  it('rejects an empty upload', async () => {
    const { auth } = await createUser('admin');
    const event = await insertEvent();

    const res = await upload(event.id, Buffer.alloc(0), auth);

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Choose an image to upload');
  });

  it('rejects images larger than 2 MB', async () => {
    const { auth } = await createUser('admin');
    const event = await insertEvent();
    const big = Buffer.concat([PNG, Buffer.alloc(2 * 1024 * 1024)]);

    const res = await upload(event.id, big, auth);

    expect(res.status).toBe(413);
    expect(res.body.error).toBe('Image must be 2 MB or smaller');
  });

  it('replaces an existing image', async () => {
    const { auth } = await createUser('admin');
    const event = await insertEvent();
    await upload(event.id, PNG, auth);

    await upload(event.id, JPEG, auth, 'image/jpeg');

    expect(await EventImageModel.countDocuments({ event: event._id })).toBe(1);
    const image = await request(app).get(`/api/events/${event.id}/image`);
    expect(image.headers['content-type']).toBe('image/jpeg');
  });

  it('returns 404 for an unknown event', async () => {
    const { auth } = await createUser('admin');

    const res = await upload('64b7f0c2a1b2c3d4e5f60718', PNG, auth);

    expect(res.status).toBe(404);
  });

  it('refuses normal users and visitors', async () => {
    const { auth } = await createUser('user');
    const event = await insertEvent();

    expect((await upload(event.id, PNG, auth)).status).toBe(403);
    expect((await upload(event.id, PNG, {})).status).toBe(401);
  });
});

describe('GET /api/events/:id/image', () => {
  it('serves the stored bytes without needing a login, so <img> tags work', async () => {
    const { auth } = await createUser('admin');
    const event = await insertEvent();
    await upload(event.id, PNG, auth);

    const res = await request(app).get(`/api/events/${event.id}/image`).buffer(true).parse((r, cb) => {
      const chunks: Buffer[] = [];
      r.on('data', (c: Buffer) => chunks.push(c));
      r.on('end', () => cb(null, Buffer.concat(chunks)));
    });

    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toBe('image/png');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(Buffer.compare(res.body as Buffer, PNG)).toBe(0);
  });

  it('returns 404 when the event has no image', async () => {
    const event = await insertEvent();

    expect((await request(app).get(`/api/events/${event.id}/image`)).status).toBe(404);
    expect((await request(app).get('/api/events/not-an-id/image')).status).toBe(404);
  });
});

describe('DELETE /api/events/:id/image (admin only)', () => {
  it('removes the image and clears the image URL', async () => {
    const { auth } = await createUser('admin');
    const event = await insertEvent();
    await upload(event.id, PNG, auth);

    const res = await request(app).delete(`/api/events/${event.id}/image`).set(auth);

    expect(res.status).toBe(200);
    expect(res.body.event.imageUrl).toBeNull();
    expect((await request(app).get(`/api/events/${event.id}/image`)).status).toBe(404);
  });

  it('refuses normal users', async () => {
    const { auth } = await createUser('user');
    const event = await insertEvent();

    expect((await request(app).delete(`/api/events/${event.id}/image`).set(auth)).status).toBe(403);
  });
});

describe('deleting an event', () => {
  it('also deletes its image', async () => {
    const { auth } = await createUser('admin');
    const event = await insertEvent();
    await upload(event.id, PNG, auth);

    await request(app).delete(`/api/events/${event.id}`).set(auth);

    expect(await EventImageModel.countDocuments({ event: event._id })).toBe(0);
  });
});
