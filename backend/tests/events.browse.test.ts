import request from 'supertest';
import { createApp } from '../src/app';
import { createUser, daysFromNow, insertEvent } from './helpers';

const app = createApp();
let auth: { Authorization: string };

beforeEach(async () => {
  ({ auth } = await createUser('user'));
});

const names = (res: request.Response) => res.body.events.map((e: { name: string }) => e.name);

describe('GET /api/events', () => {
  it('lists only upcoming events, soonest first', async () => {
    await insertEvent({ name: 'Later', dateTime: daysFromNow(20) });
    await insertEvent({ name: 'Past', dateTime: daysFromNow(-2) });
    await insertEvent({ name: 'Sooner', dateTime: daysFromNow(3) });

    const res = await request(app).get('/api/events').set(auth);

    expect(res.status).toBe(200);
    expect(names(res)).toEqual(['Sooner', 'Later']);
  });

  it('includes sold-out upcoming events so the UI can show them as sold out', async () => {
    await insertEvent({ name: 'Sold Out', seatsAvailable: 0 });

    const res = await request(app).get('/api/events').set(auth);

    expect(names(res)).toEqual(['Sold Out']);
    expect(res.body.events[0].seatsAvailable).toBe(0);
  });

  it('requires authentication', async () => {
    const res = await request(app).get('/api/events');
    expect(res.status).toBe(401);
  });
});

describe('GET /api/events/:id', () => {
  it('returns a single event', async () => {
    const event = await insertEvent({ name: 'Solo' });

    const res = await request(app).get(`/api/events/${event.id}`).set(auth);

    expect(res.status).toBe(200);
    expect(res.body.event).toMatchObject({ id: event.id, name: 'Solo' });
  });

  it('returns 404 for an unknown event', async () => {
    const res = await request(app).get('/api/events/64b000000000000000000000').set(auth);
    expect(res.status).toBe(404);
  });
});

describe('GET /api/events/search', () => {
  beforeEach(async () => {
    await insertEvent({ name: 'Summer Rock Fest', venue: 'Riverside Park', category: 'concert', price: 80, dateTime: daysFromNow(10) });
    await insertEvent({ name: 'Tech Summit', venue: 'Expo Centre', category: 'conference', price: 300, dateTime: daysFromNow(40) });
    await insertEvent({ name: 'City Derby', venue: 'Riverside Stadium', category: 'sports', price: 45, dateTime: daysFromNow(5) });
    await insertEvent({ name: 'Hamlet', venue: 'Royal Theatre', category: 'theatre', price: 60, dateTime: daysFromNow(25) });
    await insertEvent({ name: 'Old Rock Show', venue: 'Riverside Park', category: 'concert', price: 50, dateTime: daysFromNow(-5) });
  });

  const search = (query: Record<string, string | number>) =>
    request(app).get('/api/events/search').query(query).set(auth);

  it('returns all upcoming events when no filters are given', async () => {
    const res = await search({});
    expect(res.status).toBe(200);
    expect(names(res)).toEqual(['City Derby', 'Summer Rock Fest', 'Hamlet', 'Tech Summit']);
  });

  it('matches part of the name, ignoring case', async () => {
    expect(names(await search({ name: 'rock' }))).toEqual(['Summer Rock Fest']);
  });

  it('matches part of the venue, ignoring case', async () => {
    expect(names(await search({ venue: 'riverside' }))).toEqual(['City Derby', 'Summer Rock Fest']);
  });

  it('filters by category', async () => {
    expect(names(await search({ category: 'theatre' }))).toEqual(['Hamlet']);
  });

  it('filters by date range (inclusive)', async () => {
    const res = await search({ from: daysFromNow(6).toISOString(), to: daysFromNow(30).toISOString() });
    expect(names(res)).toEqual(['Summer Rock Fest', 'Hamlet']);
  });

  it('can find past events when an earlier start date is given', async () => {
    const res = await search({ name: 'rock', from: daysFromNow(-10).toISOString() });
    expect(names(res)).toEqual(['Old Rock Show', 'Summer Rock Fest']);
  });

  it('filters by price range (inclusive)', async () => {
    expect(names(await search({ minPrice: 45, maxPrice: 80 }))).toEqual(['City Derby', 'Summer Rock Fest', 'Hamlet']);
  });

  it('combines filters', async () => {
    expect(names(await search({ venue: 'riverside', category: 'concert', maxPrice: 100 }))).toEqual(['Summer Rock Fest']);
  });

  it('treats special characters in text as plain text', async () => {
    const res = await search({ name: '.*' });
    expect(res.status).toBe(200);
    expect(names(res)).toEqual([]);
  });

  it.each([
    ['unknown category', { category: 'circus' }],
    ['invalid date', { from: 'someday' }],
    ['non-numeric price', { minPrice: 'cheap' }],
    ['min price above max price', { minPrice: 100, maxPrice: 10 }],
    ['start date after end date', { from: daysFromNow(10).toISOString(), to: daysFromNow(1).toISOString() }],
  ])('rejects %s', async (_label, query) => {
    const res = await search(query);
    expect(res.status).toBe(400);
  });
});
