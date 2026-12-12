import { readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { SAMPLE_EVENT_PHOTOS } from '../src/scripts/data/sampleEventPhotos';
import { SAMPLE_EVENTS } from '../src/scripts/data/sampleEvents';
import { detectImageType, MAX_IMAGE_BYTES } from '../src/services/eventImageService';

const IMAGE_DIR = path.resolve(__dirname, '../seed-images/current-events');

describe('sample event photos data', () => {
  it('has a photo for every sample event', () => {
    expect(SAMPLE_EVENT_PHOTOS.map((p) => p.code).sort()).toEqual(SAMPLE_EVENTS.map((e) => e.code).sort());
  });

  it.each(SAMPLE_EVENT_PHOTOS.map((p) => [p.code, p] as const))('%s has a valid, credited photo', (_code, photo) => {
    const file = path.join(IMAGE_DIR, photo.file);
    expect(statSync(file).size).toBeLessThanOrEqual(MAX_IMAGE_BYTES);
    expect(detectImageType(readFileSync(file))).not.toBeNull();
    expect(photo.credit).toMatch(/^Photo: .+, (CC[\w .-]*|Public domain), via Wikimedia Commons$/);
    expect(photo.creditUrl).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
  });
});
