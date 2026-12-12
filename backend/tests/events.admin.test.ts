import request from 'supertest';
import { createApp } from '../src/app';
import { EventModel } from '../src/models/Event';
import { createUser, daysFromNow, eventInput, insertEvent } from './helpers';

const app = createApp();

describe('POST /api/events (admin only)', () => {
  it('lets an admin create an event and returns it', async () => {
    const { auth } = await createUser('admin');
    const input = eventInput({ code: 'ROCK-2027', name: 'Rock Night' });

    const res = await request(app).post('/api/events').set(auth).send(input);

    expect(res.status).toBe(201);
    expect(res.body.event).toEqual({
      id: expect.any(String),
      code: 'ROCK-2027',
      name: 'Rock Night',
      venue: 'City Arena',
      category: 'concert',
      dateTime: input.dateTime,
      price: 49.5,
      seatsAvailable: 100,
      description: '',
      imageUrl: null,
      imageCredit: null,
      imageCreditUrl: null,
    });
  });

  it('stores event codes in upper case', async () => {
    const { auth } = await createUser('admin');
    const res = await request(app).post('/api/events').set(auth).send(eventInput({ code: 'jazz-01' }));

    expect(res.body.event.code).toBe('JAZZ-01');
  });

  it('rejects a duplicate event code, ignoring letter case', async () => {
    const { auth } = await createUser('admin');
    await request(app).post('/api/events').set(auth).send(eventInput({ code: 'DUP-1' }));

    const res = await request(app).post('/api/events').set(auth).send(eventInput({ code: 'dup-1' }));

    expect(res.status).toBe(409);
    expect(res.body.error).toBe('An event with code DUP-1 already exists');
    expect(await EventModel.countDocuments()).toBe(1);
  });

  it('forbids normal users', async () => {
    const { auth } = await createUser('user');
    const res = await request(app).post('/api/events').set(auth).send(eventInput());

    expect(res.status).toBe(403);
    expect(res.body.error).toBe('Admin access required');
  });

  it('requires authentication', async () => {
    const res = await request(app).post('/api/events').send(eventInput());
    expect(res.status).toBe(401);
  });

  it.each([
    ['missing name', { name: '' }, 'name'],
    ['missing venue', { venue: '' }, 'venue'],
    ['unknown category', { category: 'circus' }, 'category'],
    ['invalid date', { dateTime: 'tomorrow-ish' }, 'dateTime'],
    ['date in the past', { dateTime: daysFromNow(-1).toISOString() }, 'dateTime'],
    ['negative price', { price: -5 }, 'price'],
    ['fractional seats', { seatsAvailable: 10.5 }, 'seatsAvailable'],
    ['negative seats', { seatsAvailable: -1 }, 'seatsAvailable'],
  ])('rejects %s', async (_label, overrides, field) => {
    const { auth } = await createUser('admin');
    const res = await request(app).post('/api/events').set(auth).send(eventInput(overrides));

    expect(res.status).toBe(400);
    expect(res.body.details).toEqual(expect.arrayContaining([expect.objectContaining({ field })]));
  });
});

describe('PUT /api/events/:id (admin only)', () => {
  it('updates only the fields that were sent', async () => {
    const { auth } = await createUser('admin');
    const event = await insertEvent({ name: 'Old Name', price: 20 });

    const res = await request(app).put(`/api/events/${event.id}`).set(auth).send({ name: 'New Name', price: 25 });

    expect(res.status).toBe(200);
    expect(res.body.event).toMatchObject({ name: 'New Name', price: 25, venue: event.venue, code: event.code });
  });

  it('allows keeping the same code', async () => {
    const { auth } = await createUser('admin');
    const event = await insertEvent({ code: 'SAME-1' });

    const res = await request(app).put(`/api/events/${event.id}`).set(auth).send({ code: 'same-1', name: 'Renamed' });

    expect(res.status).toBe(200);
  });

  it("rejects changing the code to another event's code", async () => {
    const { auth } = await createUser('admin');
    await insertEvent({ code: 'TAKEN-1' });
    const event = await insertEvent({ code: 'MINE-1' });

    const res = await request(app).put(`/api/events/${event.id}`).set(auth).send({ code: 'taken-1' });

    expect(res.status).toBe(409);
    expect(res.body.error).toBe('An event with code TAKEN-1 already exists');
    expect((await EventModel.findById(event.id))!.code).toBe('MINE-1');
  });

  it('rejects invalid values', async () => {
    const { auth } = await createUser('admin');
    const event = await insertEvent();

    const res = await request(app).put(`/api/events/${event.id}`).set(auth).send({ price: 'free' });

    expect(res.status).toBe(400);
  });

  it('returns 404 for an unknown or malformed id', async () => {
    const { auth } = await createUser('admin');

    const unknown = await request(app).put('/api/events/64b000000000000000000000').set(auth).send({ name: 'X' });
    const malformed = await request(app).put('/api/events/not-an-id').set(auth).send({ name: 'X' });

    expect(unknown.status).toBe(404);
    expect(malformed.status).toBe(404);
    expect(unknown.body.error).toBe('Event not found');
  });

  it('forbids normal users', async () => {
    const { auth } = await createUser('user');
    const event = await insertEvent();

    const res = await request(app).put(`/api/events/${event.id}`).set(auth).send({ name: 'Hacked' });

    expect(res.status).toBe(403);
  });
});

describe('DELETE /api/events/:id (admin only)', () => {
  it('deletes the event', async () => {
    const { auth } = await createUser('admin');
    const event = await insertEvent();

    const res = await request(app).delete(`/api/events/${event.id}`).set(auth);

    expect(res.status).toBe(204);
    expect(await EventModel.findById(event.id)).toBeNull();
  });

  it('returns 404 for an unknown event', async () => {
    const { auth } = await createUser('admin');
    const res = await request(app).delete('/api/events/64b000000000000000000000').set(auth);
    expect(res.status).toBe(404);
  });

  it('forbids normal users', async () => {
    const { auth } = await createUser('user');
    const event = await insertEvent();

    const res = await request(app).delete(`/api/events/${event.id}`).set(auth);

    expect(res.status).toBe(403);
    expect(await EventModel.findById(event.id)).not.toBeNull();
  });
});
