import { readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { PAST_SHOWS } from '../src/scripts/data/pastShows';
import { detectImageType, MAX_IMAGE_BYTES } from '../src/services/eventImageService';

const IMAGE_DIR = path.resolve(__dirname, '../seed-images/past-shows');

describe('past shows data', () => {
  it('has unique codes', () => {
    const codes = PAST_SHOWS.map((s) => s.code);
    expect(new Set(codes).size).toBe(codes.length);
  });

  it.each(PAST_SHOWS.map((s) => [s.code, s] as const))('%s is a past event with a valid, credited photo', (_code, show) => {
    expect(new Date(show.dateTime).getTime()).toBeLessThan(Date.now());
    const file = path.join(IMAGE_DIR, show.image.file);
    expect(statSync(file).size).toBeLessThanOrEqual(MAX_IMAGE_BYTES);
    expect(detectImageType(readFileSync(file))).not.toBeNull();
    expect(show.image.credit).toMatch(/^Photo: .+, (CC[\w .-]*|Public domain), via Wikimedia Commons$/);
    expect(show.image.creditUrl).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
  });
});
