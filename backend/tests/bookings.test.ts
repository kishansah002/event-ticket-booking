import request from 'supertest';
import { createApp } from '../src/app';
import { BookingModel } from '../src/models/Booking';
import { EventModel } from '../src/models/Event';
import { createUser, daysFromNow, insertEvent } from './helpers';

const app = createApp();

const seatsOf = async (id: string) => (await EventModel.findById(id))!.seatsAvailable;
const book = (eventId: string, auth: Record<string, string>, body: unknown) =>
  request(app).post(`/api/events/${eventId}/book`).set(auth).send(body as object);

describe('POST /api/events/:id/book', () => {
  it('books tickets, reduces seats and stores the booking record', async () => {
    const { user, auth } = await createUser();
    const event = await insertEvent({ name: 'Jazz Night', price: 25.5, seatsAvailable: 10 });

    const res = await book(event.id, auth, { tickets: 3 });

    expect(res.status).toBe(201);
    expect(res.body.booking).toMatchObject({
      id: expect.any(String),
      tickets: 3,
      unitPrice: 25.5,
      totalPrice: 76.5,
      status: 'confirmed',
      bookedAt: expect.any(String),
      event: { id: event.id, code: event.code, name: 'Jazz Night', venue: event.venue, dateTime: event.dateTime.toISOString() },
    });
    expect(await seatsOf(event.id)).toBe(7);

    const stored = await BookingModel.findById(res.body.booking.id);
    expect(stored!.user.toString()).toBe(user.id);
    expect(stored!.event.toString()).toBe(event.id);
    expect(stored!.totalPrice).toBe(76.5);
    expect(stored!.status).toBe('confirmed');
  });

  it('keeps the price paid even if the event price changes later', async () => {
    const { auth } = await createUser();
    const admin = await createUser('admin');
    const event = await insertEvent({ price: 10 });
    const booked = await book(event.id, auth, { tickets: 2 });

    await request(app).put(`/api/events/${event.id}`).set(admin.auth).send({ price: 99 });
    const mine = await request(app).get('/api/bookings/me').set(auth);

    expect(mine.body.bookings[0]).toMatchObject({ id: booked.body.booking.id, unitPrice: 10, totalPrice: 20 });
  });

  it('allows booking exactly the remaining seats', async () => {
    const { auth } = await createUser();
    const event = await insertEvent({ seatsAvailable: 4 });

    const res = await book(event.id, auth, { tickets: 4 });

    expect(res.status).toBe(201);
    expect(await seatsOf(event.id)).toBe(0);
  });

  it.each([
    ['zero tickets', { tickets: 0 }],
    ['negative tickets', { tickets: -2 }],
    ['fractional tickets', { tickets: 1.5 }],
    ['non-numeric tickets', { tickets: 'two' }],
    ['missing tickets', {}],
  ])('rejects %s without changing seats', async (_label, body) => {
    const { auth } = await createUser();
    const event = await insertEvent({ seatsAvailable: 10 });

    const res = await book(event.id, auth, body);

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Validation failed');
    expect(res.body.details[0].field).toBe('tickets');
    expect(await seatsOf(event.id)).toBe(10);
    expect(await BookingModel.countDocuments()).toBe(0);
  });

  it('rejects more tickets than seats available', async () => {
    const { auth } = await createUser();
    const event = await insertEvent({ seatsAvailable: 2 });

    const res = await book(event.id, auth, { tickets: 3 });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Only 2 seats are available for this event');
    expect(await seatsOf(event.id)).toBe(2);
    expect(await BookingModel.countDocuments()).toBe(0);
  });

  it('rejects booking a sold-out event', async () => {
    const { auth } = await createUser();
    const event = await insertEvent({ seatsAvailable: 0 });

    const res = await book(event.id, auth, { tickets: 1 });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('This event is sold out');
  });

  it('rejects booking an event that has already started', async () => {
    const { auth } = await createUser();
    const event = await insertEvent({ dateTime: daysFromNow(-1), seatsAvailable: 10 });

    const res = await book(event.id, auth, { tickets: 1 });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('This event has already started and can no longer be booked');
    expect(await seatsOf(event.id)).toBe(10);
  });

  it('returns 404 for an unknown event', async () => {
    const { auth } = await createUser();
    const res = await book('64b000000000000000000000', auth, { tickets: 1 });
    expect(res.status).toBe(404);
  });

  it('requires authentication', async () => {
    const event = await insertEvent();
    const res = await request(app).post(`/api/events/${event.id}/book`).send({ tickets: 1 });
    expect(res.status).toBe(401);
  });

  it('never oversells when many people book the last seats at once', async () => {
    const event = await insertEvent({ seatsAvailable: 5 });
    const buyers = await Promise.all(Array.from({ length: 12 }, () => createUser()));

    const results = await Promise.all(buyers.map(({ auth }) => book(event.id, auth, { tickets: 1 })));

    expect(results.filter((r) => r.status === 201)).toHaveLength(5);
    expect(results.filter((r) => r.status === 400)).toHaveLength(7);
    expect(await seatsOf(event.id)).toBe(0);
    expect(await BookingModel.countDocuments({ status: 'confirmed' })).toBe(5);
  });
});

describe('POST /api/events/:id/add-seats (admin only)', () => {
  it('increases the seats available', async () => {
    const { auth } = await createUser('admin');
    const event = await insertEvent({ seatsAvailable: 10 });

    const res = await request(app).post(`/api/events/${event.id}/add-seats`).set(auth).send({ seats: 50 });

    expect(res.status).toBe(200);
    expect(res.body.event.seatsAvailable).toBe(60);
    expect(await seatsOf(event.id)).toBe(60);
  });

  it.each([[0], [-5], [2.5], ['ten']])('rejects %s seats', async (seats) => {
    const { auth } = await createUser('admin');
    const event = await insertEvent({ seatsAvailable: 10 });

    const res = await request(app).post(`/api/events/${event.id}/add-seats`).set(auth).send({ seats });

    expect(res.status).toBe(400);
    expect(await seatsOf(event.id)).toBe(10);
  });

  it('forbids normal users', async () => {
    const { auth } = await createUser();
    const event = await insertEvent({ seatsAvailable: 10 });

    const res = await request(app).post(`/api/events/${event.id}/add-seats`).set(auth).send({ seats: 5 });

    expect(res.status).toBe(403);
    expect(await seatsOf(event.id)).toBe(10);
  });

  it('returns 404 for an unknown event', async () => {
    const { auth } = await createUser('admin');
    const res = await request(app).post('/api/events/64b000000000000000000000/add-seats').set(auth).send({ seats: 5 });
    expect(res.status).toBe(404);
  });
});

describe('GET /api/bookings/me', () => {
  it("lists only the logged-in user's bookings, newest first", async () => {
    const me = await createUser();
    const someoneElse = await createUser();
    const first = await insertEvent({ name: 'First' });
    const second = await insertEvent({ name: 'Second' });
    await book(first.id, me.auth, { tickets: 1 });
    await book(first.id, someoneElse.auth, { tickets: 2 });
    await book(second.id, me.auth, { tickets: 2 });

    const res = await request(app).get('/api/bookings/me').set(me.auth);

    expect(res.status).toBe(200);
    expect(res.body.bookings.map((b: { event: { name: string } }) => b.event.name)).toEqual(['Second', 'First']);
  });

  it('says whether each booking can still be cancelled', async () => {
    const { user, auth } = await createUser();
    const future = await insertEvent({ name: 'Future' });
    const past = await insertEvent({ name: 'Past', dateTime: daysFromNow(-1) });
    await book(future.id, auth, { tickets: 1 });
    await BookingModel.create({
      user: user._id,
      event: past._id,
      eventSnapshot: { code: past.code, name: past.name, venue: past.venue, dateTime: past.dateTime },
      tickets: 1,
      unitPrice: past.price,
      totalPrice: past.price,
      status: 'confirmed',
      bookedAt: daysFromNow(-3),
    });

    const res = await request(app).get('/api/bookings/me').set(auth);
    const byName = Object.fromEntries(res.body.bookings.map((b: any) => [b.event.name, b.canCancel]));

    expect(byName).toEqual({ Future: true, Past: false });
  });

  it('requires authentication', async () => {
    const res = await request(app).get('/api/bookings/me');
    expect(res.status).toBe(401);
  });
});

describe('POST /api/bookings/:id/cancel', () => {
  it('cancels the booking and returns its tickets to the event', async () => {
    const { auth } = await createUser();
    const event = await insertEvent({ seatsAvailable: 10 });
    const booked = await book(event.id, auth, { tickets: 4 });

    const res = await request(app).post(`/api/bookings/${booked.body.booking.id}/cancel`).set(auth);

    expect(res.status).toBe(200);
    expect(res.body.booking).toMatchObject({ status: 'cancelled', canCancel: false, cancelledAt: expect.any(String) });
    expect(await seatsOf(event.id)).toBe(10);
  });

  it('cannot cancel the same booking twice', async () => {
    const { auth } = await createUser();
    const event = await insertEvent({ seatsAvailable: 10 });
    const booked = await book(event.id, auth, { tickets: 4 });
    await request(app).post(`/api/bookings/${booked.body.booking.id}/cancel`).set(auth);

    const res = await request(app).post(`/api/bookings/${booked.body.booking.id}/cancel`).set(auth);

    expect(res.status).toBe(409);
    expect(res.body.error).toBe('This booking is already cancelled');
    expect(await seatsOf(event.id)).toBe(10);
  });

  it('returns tickets only once even if cancel is sent twice at the same time', async () => {
    const { auth } = await createUser();
    const event = await insertEvent({ seatsAvailable: 10 });
    const booked = await book(event.id, auth, { tickets: 4 });
    const cancel = () => request(app).post(`/api/bookings/${booked.body.booking.id}/cancel`).set(auth);

    const results = await Promise.all([cancel(), cancel(), cancel()]);

    expect(results.filter((r) => r.status === 200)).toHaveLength(1);
    expect(await seatsOf(event.id)).toBe(10);
  });

  it("forbids cancelling someone else's booking", async () => {
    const owner = await createUser();
    const other = await createUser();
    const event = await insertEvent({ seatsAvailable: 10 });
    const booked = await book(event.id, owner.auth, { tickets: 2 });

    const res = await request(app).post(`/api/bookings/${booked.body.booking.id}/cancel`).set(other.auth);

    expect(res.status).toBe(403);
    expect(res.body.error).toBe('You can only cancel your own bookings');
    expect(await seatsOf(event.id)).toBe(8);
  });

  it('cannot cancel after the event has started', async () => {
    const { auth } = await createUser();
    const event = await insertEvent({ seatsAvailable: 10 });
    const booked = await book(event.id, auth, { tickets: 2 });
    await EventModel.updateOne({ _id: event._id }, { dateTime: daysFromNow(-1) });

    const res = await request(app).post(`/api/bookings/${booked.body.booking.id}/cancel`).set(auth);

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Bookings cannot be cancelled after the event has started');
    expect(await seatsOf(event.id)).toBe(8);
  });

  it('returns 404 for an unknown booking', async () => {
    const { auth } = await createUser();
    const res = await request(app).post('/api/bookings/64b000000000000000000000/cancel').set(auth);
    expect(res.status).toBe(404);
  });
});

describe('deleting an event that has bookings', () => {
  it('cancels its confirmed bookings but keeps them in the history', async () => {
    const { auth } = await createUser();
    const admin = await createUser('admin');
    const event = await insertEvent({ name: 'Doomed Gig' });
    await book(event.id, auth, { tickets: 2 });

    await request(app).delete(`/api/events/${event.id}`).set(admin.auth);
    const res = await request(app).get('/api/bookings/me').set(auth);

    expect(res.body.bookings).toHaveLength(1);
    expect(res.body.bookings[0]).toMatchObject({ status: 'cancelled', canCancel: false, event: { name: 'Doomed Gig' } });
  });
});
