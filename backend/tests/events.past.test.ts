import request from 'supertest';
import { createApp } from '../src/app';
import { EventModel } from '../src/models/Event';
import { createUser, daysFromNow, insertEvent } from './helpers';

const app = createApp();

describe('GET /api/events/past', () => {
  beforeEach(async () => {
    await EventModel.deleteMany({});
  });

  it('lists only events that have already happened, most recent first', async () => {
    const { auth } = await createUser();
    await insertEvent({ name: 'Long ago', dateTime: daysFromNow(-400) });
    await insertEvent({ name: 'Last week', dateTime: daysFromNow(-7) });
    await insertEvent({ name: 'Next week', dateTime: daysFromNow(7) });

    const res = await request(app).get('/api/events/past').set(auth);

    expect(res.status).toBe(200);
    expect(res.body.events.map((e: { name: string }) => e.name)).toEqual(['Last week', 'Long ago']);
  });

  it('requires a login', async () => {
    expect((await request(app).get('/api/events/past')).status).toBe(401);
  });
});

describe('photo credits', () => {
  it('lets an admin record who took the poster photo and where it came from', async () => {
    const { auth } = await createUser('admin');
    const event = await insertEvent();

    const res = await request(app).put(`/api/events/${event.id}`).set(auth).send({
      imageCredit: 'Photo: Jane Doe, CC BY-SA 4.0, via Wikimedia Commons',
      imageCreditUrl: 'https://commons.wikimedia.org/wiki/File:Example.jpg',
    });

    expect(res.status).toBe(200);
    expect(res.body.event.imageCredit).toBe('Photo: Jane Doe, CC BY-SA 4.0, via Wikimedia Commons');
    expect(res.body.event.imageCreditUrl).toBe('https://commons.wikimedia.org/wiki/File:Example.jpg');
  });

  it('only accepts http(s) links for the credit', async () => {
    const { auth } = await createUser('admin');
    const event = await insertEvent();

    const res = await request(app).put(`/api/events/${event.id}`).set(auth).send({ imageCreditUrl: 'javascript:alert(1)' });

    expect(res.status).toBe(400);
    expect(res.body.details[0].field).toBe('imageCreditUrl');
  });

  it('clears the credit when the image is removed', async () => {
    const { auth } = await createUser('admin');
    const event = await insertEvent({ imageCredit: 'Photo: someone', imageCreditUrl: 'https://example.com/photo' });

    const res = await request(app).delete(`/api/events/${event.id}/image`).set(auth);

    expect(res.body.event.imageCredit).toBeNull();
    expect(res.body.event.imageCreditUrl).toBeNull();
  });
});
