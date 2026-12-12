import { EventImageModel } from '../src/models/EventImage';
import { EventModel } from '../src/models/Event';
import { loadShowcaseEvents, type ShowcaseEvent } from '../src/scripts/showcase';

const PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(32, 7)]);

const show = (overrides: Partial<ShowcaseEvent> = {}): ShowcaseEvent => ({
  code: 'PAST-SHOW-1',
  name: 'A Real Past Show',
  venue: 'Some Stadium, Some City',
  category: 'concert',
  dateTime: '2024-03-16T19:30:00+05:30',
  description: 'What happened.',
  image: { file: 'show.png', credit: 'Photo: A. Person, CC BY-SA 4.0, via Wikimedia Commons', creditUrl: 'https://commons.wikimedia.org/wiki/File:X.jpg' },
  ...overrides,
});

describe('loadShowcaseEvents', () => {
  beforeEach(async () => {
    await EventModel.deleteMany({ code: /^PAST-SHOW/ });
  });

  it('stores each show as an ended event with its photo and credit', async () => {
    await loadShowcaseEvents([show()], async () => PNG);

    const event = await EventModel.findOne({ code: 'PAST-SHOW-1' });
    expect(event).not.toBeNull();
    expect(event!.dateTime.toISOString()).toBe('2024-03-16T14:00:00.000Z');
    expect(event!.seatsAvailable).toBe(0);
    expect(event!.imageCredit).toMatch(/Wikimedia Commons/);
    expect(event!.imageUpdatedAt).toBeInstanceOf(Date);
    const image = await EventImageModel.findOne({ event: event!._id });
    expect(image?.contentType).toBe('image/png');
  });

  it('can be run again without creating duplicates', async () => {
    await loadShowcaseEvents([show()], async () => PNG);
    await loadShowcaseEvents([show({ name: 'Renamed' })], async () => PNG);

    const events = await EventModel.find({ code: 'PAST-SHOW-1' });
    expect(events).toHaveLength(1);
    expect(events[0].name).toBe('Renamed');
    expect(await EventImageModel.countDocuments({ event: events[0]._id })).toBe(1);
  });

  it('refuses a show dated in the future', async () => {
    await expect(loadShowcaseEvents([show({ dateTime: '2999-01-01T00:00:00Z' })], async () => PNG)).rejects.toThrow(/has not happened yet/);
  });
});
