import { EventImageModel } from '../src/models/EventImage';
import { EventModel } from '../src/models/Event';
import { attachEventPhotos, type EventPhoto } from '../src/scripts/eventPhotos';

const PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(32, 7)]);
const JPEG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(32, 1)]);

const photo = (overrides: Partial<EventPhoto> = {}): EventPhoto => ({
  code: 'PHOTO-EVT',
  file: 'photo.png',
  credit: 'Photo: A. Person, CC BY 2.0, via Wikimedia Commons',
  creditUrl: 'https://commons.wikimedia.org/wiki/File:X.jpg',
  ...overrides,
});

const makeEvent = (code = 'PHOTO-EVT') =>
  EventModel.create({
    code,
    name: 'Upcoming Show',
    venue: 'Hall',
    category: 'concert',
    dateTime: new Date(Date.now() + 7 * 864e5),
    price: 999,
    seatsAvailable: 120,
    description: 'Soon.',
  });

describe('attachEventPhotos', () => {
  beforeEach(async () => {
    await EventModel.deleteMany({ code: /^PHOTO-/ });
    await EventImageModel.deleteMany({});
  });

  it('adds the photo and credit to an existing event without changing anything else', async () => {
    const created = await makeEvent();

    const result = await attachEventPhotos([photo()], async () => PNG);

    expect(result).toEqual({ attached: ['PHOTO-EVT'], missing: [], kept: [] });
    const event = await EventModel.findById(created._id);
    expect(event!.imageCredit).toMatch(/Wikimedia Commons/);
    expect(event!.imageCreditUrl).toBe('https://commons.wikimedia.org/wiki/File:X.jpg');
    expect(event!.imageUpdatedAt).toBeInstanceOf(Date);
    expect(event!.price).toBe(999);
    expect(event!.seatsAvailable).toBe(120);
    expect(event!.name).toBe('Upcoming Show');
    const image = await EventImageModel.findOne({ event: created._id });
    expect(image?.contentType).toBe('image/png');
  });

  it('matches codes case-insensitively and reports codes with no event', async () => {
    await makeEvent();

    const result = await attachEventPhotos([photo({ code: 'photo-evt' }), photo({ code: 'PHOTO-NONE' })], async () => PNG);

    expect(result.attached).toEqual(['PHOTO-EVT']);
    expect(result.missing).toEqual(['PHOTO-NONE']);
    expect(await EventModel.countDocuments({ code: 'PHOTO-NONE' })).toBe(0);
  });

  it('keeps an image an admin already uploaded', async () => {
    const created = await makeEvent();
    await EventImageModel.create({ event: created._id, data: JPEG, contentType: 'image/jpeg', size: JPEG.length });
    await EventModel.updateOne({ _id: created._id }, { imageUpdatedAt: new Date(), imageCredit: null });

    const result = await attachEventPhotos([photo()], async () => PNG);

    expect(result).toEqual({ attached: [], missing: [], kept: ['PHOTO-EVT'] });
    const image = await EventImageModel.findOne({ event: created._id });
    expect(image?.contentType).toBe('image/jpeg');
    expect((await EventModel.findById(created._id))!.imageCredit).toBeNull();
  });

  it('can be run again without duplicating images', async () => {
    const created = await makeEvent();
    await attachEventPhotos([photo()], async () => PNG);
    const second = await attachEventPhotos([photo()], async () => PNG);

    expect(second.kept).toEqual(['PHOTO-EVT']);
    expect(await EventImageModel.countDocuments({ event: created._id })).toBe(1);
  });

  it('refuses a file that is not an image', async () => {
    await makeEvent();
    await expect(attachEventPhotos([photo()], async () => Buffer.from('not an image'))).rejects.toThrow(/not a JPEG, PNG or WebP/);
  });
});
