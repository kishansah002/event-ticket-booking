import type { ShowcaseEvent } from '../showcase';

/**
 * Real events that have already taken place. Dates and venues were checked
 * against news coverage; start times are approximate. Photos are freely
 * licensed from Wikimedia Commons and credited exactly as their licences
 * require. Where no photo of the event itself exists, the caption says what
 * the photo actually shows. See seed-images/past-shows/CREDITS.md.
 */
export const PAST_SHOWS: ShowcaseEvent[] = [
  {
    code: 'COLDPLAY-MUM-25',
    name: 'Coldplay: Music of the Spheres World Tour',
    venue: 'DY Patil Stadium, Navi Mumbai',
    category: 'concert',
    dateTime: '2025-01-18T19:00:00+05:30',
    description:
      "Coldplay's first India show in nine years opened a three-night run in Navi Mumbai (18, 19 and 21 January 2025). Tickets started at ₹2,500 and sold out within minutes, and a third night was added because of demand.",
    image: {
      file: 'coldplay-mumbai-2025.jpg',
      credit: 'Photo: Coldplay on the same tour at the Philippine Arena, 20 Jan 2024, by Patrick Cristiano, CC BY-SA 4.0, via Wikimedia Commons',
      creditUrl: 'https://commons.wikimedia.org/wiki/File:Coldplay_in_the_Philippines_on_20_January_2024_07.jpg',
    },
  },
  {
    code: 'COLDPLAY-AMD-25',
    name: 'Coldplay: Music of the Spheres, Ahmedabad',
    venue: 'Narendra Modi Stadium, Ahmedabad',
    category: 'concert',
    dateTime: '2025-01-26T19:00:00+05:30',
    description:
      'After Mumbai, the tour moved to the world’s largest cricket stadium for two nights on 25 and 26 January 2025, closing the India leg on Republic Day.',
    image: {
      file: 'coldplay-ahmedabad-2025.jpg',
      credit: 'Photo: Coldplay on the same tour at the Philippine Arena, 20 Jan 2024, by Patrick Cristiano, CC BY-SA 4.0, via Wikimedia Commons',
      creditUrl: 'https://commons.wikimedia.org/wiki/File:Coldplay_in_the_Philippines_on_20_January_2024_13.jpg',
    },
  },
  {
    code: 'ED-SHEERAN-MUM-24',
    name: 'Ed Sheeran: +–=÷× Tour',
    venue: 'Mahalaxmi Racecourse, Mumbai',
    category: 'concert',
    dateTime: '2024-03-16T19:00:00+05:30',
    description:
      'The final show of the Asian leg of the Mathematics Tour, played on a revolving 360-degree stage. Diljit Dosanjh and Armaan Malik joined him for guest spots, and Calum Scott opened.',
    image: {
      file: 'ed-sheeran-mumbai-2024.jpg',
      credit: 'Photo: Ed Sheeran at Mahalaxmi Racecourse, 16 Mar 2024, by WarrenKennethD, CC BY-SA 4.0, via Wikimedia Commons',
      creditUrl: 'https://commons.wikimedia.org/wiki/File:Ed_Sheeran_in_Mumbai.jpg',
    },
  },
  {
    code: 'DILJIT-DEL-24',
    name: 'Diljit Dosanjh: Dil-Luminati India Tour',
    venue: 'Jawaharlal Nehru Stadium, New Delhi',
    category: 'concert',
    dateTime: '2024-10-26T19:00:00+05:30',
    description:
      'The opening night of the Dil-Luminati India tour, followed by a second Delhi show on 27 October 2024. Both sold out within minutes, before the tour went on to Jaipur, Hyderabad, Ahmedabad and more.',
    image: {
      file: 'diljit-delhi-2024.jpg',
      credit: 'Photo: Diljit Dosanjh at the Amar Singh Chamkila trailer launch, Mar 2024, by Bollywood Hungama, CC BY 3.0, via Wikimedia Commons',
      creditUrl: 'https://commons.wikimedia.org/wiki/File:Diljit_Dosanjh_snapped_at_the_trailer_launch_of_Amar_Singh_Chamkila_5.jpg',
    },
  },
  {
    code: 'LOLLA-IN-24',
    name: 'Lollapalooza India 2024',
    venue: 'Mahalaxmi Racecourse, Mumbai',
    category: 'festival',
    dateTime: '2024-01-27T12:00:00+05:30',
    description:
      'The second Indian edition of the festival ran over two days (27 and 28 January 2024) on four stages, with Sting, Jonas Brothers, Halsey, OneRepublic, Keane and Lauv headlining.',
    image: {
      file: 'lollapalooza-india-2024.jpg',
      credit: 'Photo: Lollapalooza crowd in Chicago, 2015 (not the Mumbai edition), by Aneil Lutchman, CC BY-SA 2.0, via Wikimedia Commons',
      creditUrl: 'https://commons.wikimedia.org/wiki/File:Lollapalooza_2015.JPG',
    },
  },
  {
    code: 'CWC-FINAL-23',
    name: 'ICC Men’s Cricket World Cup Final 2023: India vs Australia',
    venue: 'Narendra Modi Stadium, Ahmedabad',
    category: 'sports',
    dateTime: '2023-11-19T14:00:00+05:30',
    description:
      'In front of more than 92,000 fans, Australia bowled India out for 240 and chased it down to win by six wickets, taking a record sixth World Cup title. Travis Head was player of the match.',
    image: {
      file: 'cwc-final-2023.jpg',
      credit: 'Photo: Narendra Modi Stadium during the final, 19 Nov 2023, by Ishi6181, CC0, via Wikimedia Commons',
      creditUrl: 'https://commons.wikimedia.org/wiki/File:Narendra_modi_stadium_2023_Final_between_India_and_Australia.jpg',
    },
  },
  {
    code: 'IMC-2024',
    name: 'India Mobile Congress 2024',
    venue: 'Bharat Mandapam, New Delhi',
    category: 'conference',
    dateTime: '2024-10-15T10:00:00+05:30',
    description:
      'The eighth edition of the telecom and technology show, hosted by the Department of Telecommunications from 15 to 18 October 2024.',
    image: {
      file: 'imc-2024.jpg',
      credit: 'Photo: IMC 2024 at Bharat Mandapam, 16 Oct 2024, by Dev Jadiya, CC BY-SA 4.0, via Wikimedia Commons',
      creditUrl: 'https://commons.wikimedia.org/wiki/File:IMC_2024.jpg',
    },
  },
];
