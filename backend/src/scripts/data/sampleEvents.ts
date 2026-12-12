import type { EventCategory } from '../../models/Event';

const inDays = (days: number, hour = 19) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, 0, 0, 0);
  return d;
};

/** Sample upcoming events added by `npm run seed` to an empty database. */
export const SAMPLE_EVENTS: {
  code: string;
  name: string;
  venue: string;
  category: EventCategory;
  dateTime: Date;
  price: number;
  seatsAvailable: number;
  description: string;
}[] = [
  { code: 'ROCK-NIGHT', name: 'Rock Night Live', venue: 'Riverside Arena', category: 'concert', dateTime: inDays(7), price: 1499, seatsAvailable: 250, description: 'An evening of loud guitars and big choruses.' },
  { code: 'DEVCONF-27', name: 'DevConf 2027', venue: 'Expo Centre, Hall 2', category: 'conference', dateTime: inDays(21, 9), price: 4999, seatsAvailable: 400, description: 'Two tracks of talks on web, cloud and AI.' },
  { code: 'CITY-DERBY', name: 'City Derby', venue: 'Northgate Stadium', category: 'sports', dateTime: inDays(12, 16), price: 799, seatsAvailable: 1200, description: 'The local rivalry, back for another season.' },
  { code: 'HAMLET-RT', name: 'Hamlet', venue: 'Royal Theatre', category: 'theatre', dateTime: inDays(16), price: 999, seatsAvailable: 180, description: 'A modern staging of the classic tragedy.' },
  { code: 'LAUGH-LATE', name: 'Laugh Late', venue: 'The Basement Club', category: 'comedy', dateTime: inDays(4, 21), price: 499, seatsAvailable: 3, description: 'Stand-up showcase. Almost sold out!' },
  { code: 'SUMMER-FEST', name: 'Summer Sounds Festival', venue: 'Meadow Park', category: 'festival', dateTime: inDays(45, 12), price: 2999, seatsAvailable: 0, description: 'Three stages, one weekend. Currently sold out.' },
];
