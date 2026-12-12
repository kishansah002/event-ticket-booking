import type { EventPhoto } from '../eventPhotos';

/**
 * Freely licensed photos for the sample events, from Wikimedia Commons. They show
 * a similar kind of event, not the (fictional) event itself. Files live in
 * backend/seed-images/current-events/; see CREDITS.md there.
 */
export const SAMPLE_EVENT_PHOTOS: EventPhoto[] = [
  {
    code: 'ROCK-NIGHT',
    file: 'rock-night.jpg',
    credit: 'Photo: Concert crowd, Manchester 2012, by Grey World, CC BY 2.0, via Wikimedia Commons',
    creditUrl: 'https://commons.wikimedia.org/wiki/File:Hands_up_for_the_band.jpg',
  },
  {
    code: 'DEVCONF-27',
    file: 'devconf.jpg',
    credit: 'Photo: Conference audience, 2015, by USDA, Public domain, via Wikimedia Commons',
    creditUrl: 'https://commons.wikimedia.org/wiki/File:2015_National_Civil_Rights_Conference_(20151104-OSEC-LSC-0589).jpg',
  },
  {
    code: 'CITY-DERBY',
    file: 'city-derby.jpg',
    credit: 'Photo: Crowd at the City of Manchester Stadium, by AGilhooley, CC BY-SA 3.0, via Wikimedia Commons',
    creditUrl: 'https://commons.wikimedia.org/wiki/File:City_of_Manchester_Stadium_Crowd_Against_Hull.jpg',
  },
  {
    code: 'HAMLET-RT',
    file: 'hamlet.jpg',
    credit: 'Photo: Stage of the Somerville Theatre, by Mattsjc, CC BY-SA 4.0, via Wikimedia Commons',
    creditUrl: 'https://commons.wikimedia.org/wiki/File:Interior_of_Somerville_Theatre.jpg',
  },
  {
    code: 'LAUGH-LATE',
    file: 'laugh-late.jpg',
    credit: 'Photo: Glee Comedy Club, Cardiff, by Joseph Seddon, CC BY-SA 4.0, via Wikimedia Commons',
    creditUrl: 'https://commons.wikimedia.org/wiki/File:Glee_Club_Cardiff.jpg',
  },
  {
    code: 'SUMMER-FEST',
    file: 'summer-fest.jpg',
    credit: 'Photo: Glastonbury Festival 2016, by Czampal, CC BY-SA 4.0, via Wikimedia Commons',
    creditUrl: 'https://commons.wikimedia.org/wiki/File:Clouds,_Crowd_%26_Glastonbury.jpg',
  },
];
