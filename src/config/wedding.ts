/**
 * ─────────────────────────────────────────────────────────────
 *  EVERYTHING YOU NEED TO PERSONALISE THE INVITATION IS HERE.
 *  Names, dates, venues, words and photographs.
 * ─────────────────────────────────────────────────────────────
 *  Photos live in /public/images as `name-800.webp` and
 *  `name-1600.webp`. Refer to them here by `name` only.
 *  (`npm run photos` creates both sizes from /photos for you.)
 */

export type Photo = { name: string; alt: string; width: number; height: number; focus?: string }

export type Place = {
  /** The name guests will see. */
  name: string
  /** Street, area, city: one line each. */
  address: string[]
  /** What to search for in Google Maps (name and city usually works). */
  map: string
}

export type WeddingEvent = {
  id: 'haldi' | 'mameru' | 'garba' | 'wedding'
  name: string
  /** The name again in Gujarati, drawn large behind the panel. */
  gujarati: string
  /** One line under the name: what the ceremony is. */
  kicker: string
  /** ISO date-time including the +05:30 offset. */
  start: string
  hours: number
  /** Leave out until it is confirmed: guests then see "Venue to be announced".
   *  Example: venue: { name: 'Hall name', address: ['Street, area', 'City 380001'], map: 'Hall name, City' }, */
  venue?: Place
  text: string
  dress: string
  photo: Photo
  colours: { ground: string; ink: string; accent: string }
}

const photo = (name: string, alt: string, width: number, height: number, focus?: string): Photo => ({ name, alt, width, height, focus })

export const wedding = {
  couple: { first: 'Moksh', second: 'Simran' },
  headline: 'Two Souls, One Beautiful Journey',
  subtitle: 'Together with our families, we invite you to celebrate the beginning of our forever.',
  hashtag: '#MokshWedsSimran',

  /** The moment the countdown runs to. */
  date: '2027-01-29T10:00:00+05:30',
  /** Shown beside the date. Leave '' to show the time instead. */
  city: '',

  /** The temple in the hero. Set blessing to '' to hide the line above it. */
  temple: {
    blessing: '॥ શ્રી ઉમિયા માતાજી પ્રસન્ન ॥',
    alt: 'The Umiya Mata temple at Unjha in sunlight: carved stone domes and a tall shikhara crowned with red flags against a blue sky with towering white clouds',
  },

  opening: {
    title: 'You Are Cordially Invited',
    button: 'Open Invitation',
    /** Shown when the link has no ?guest=Name */
    guest: 'our family and friends',
  },

  interlude: {
    photo: photo('walk', 'The couple walking hand in hand along a tree-lined path, both in red', 1600, 2448, '50% 8%'),
    hindi: 'शुभ विवाह',
    english: 'Shubh Vivah, an auspicious union',
  },

  events: {
    title: 'Three days, four celebrations',
    intro: 'Turmeric to begin, the pheras in the morning light, the mama’s gifts and one long night of garba. Come for every one of them.',
    list: [
      {
        id: 'haldi', name: 'Haldi', gujarati: 'પીઠી', kicker: 'The pithi ceremony',
        start: '2027-01-28T16:00:00+05:30', hours: 3,
        text: 'Turmeric, sandalwood and rose water, rubbed on with more enthusiasm than skill. Expect to leave a little more golden than you arrived.',
        dress: 'Yellows you do not mind losing',
        photo: photo('ev-haldi2', 'Open palms dusted with turmeric above a tray of marigolds', 1280, 852, '50% 45%'),
        colours: { ground: '#E4AA33', ink: '#3A140F', accent: '#8A2618' },
      },
      {
        id: 'wedding', name: 'Wedding', gujarati: 'લગ્ન', kicker: 'Jaan, hastmelap and the seven pheras',
        start: '2027-01-29T10:00:00+05:30', hours: 4,
        text: 'The jaan arrives in the morning with the dhol ahead of it. Ganesh puja, hastmelap, then seven pheras around the sacred fire.',
        dress: 'Traditional, in reds and golds',
        photo: photo('ev-wedding', 'Two flames burning in a brass ceremonial lamp', 1280, 852, '52% 50%'),
        colours: { ground: '#641D32', ink: '#FFF8ED', accent: '#D9B878' },
      },
      {
        id: 'mameru', name: 'Mameru', gujarati: 'મામેરું', kicker: 'Blessings and gifts from the mama',
        start: '2027-01-30T16:00:00+05:30', hours: 3,
        text: 'The maternal uncle arrives with saris, jewellery and a procession of baskets. There will be tears, and then there will be chai.',
        dress: 'Greens, reds and festive silks',
        photo: photo('ev-mameru', 'Hands arranging marigolds and gifts on a red cloth beside brass vessels', 1280, 852, '60% 50%'),
        colours: { ground: '#1E4A39', ink: '#F7EBD3', accent: '#E2B65C' },
      },
      {
        id: 'garba', name: 'Garba', gujarati: 'ગરબા', kicker: 'A night of garba and dandiya raas',
        start: '2027-01-30T20:30:00+05:30', hours: 5,
        text: 'Lamps lit, the dhol at full volume and circles that keep growing until midnight. Sticks will be provided; stamina will not.',
        dress: 'Chaniya choli and kediyu, mirrors welcome',
        photo: photo('ev-garba', 'Women in bright chaniya cholis dancing garba under strings of lights', 1280, 714, '30% 50%'),
        colours: { ground: '#25204F', ink: '#FBEFE0', accent: '#F39A3B' },
      },
    ] as WeddingEvent[],
  },

  countdown: {
    title: 'Until we say yes again',
    after: 'We are married. Thank you for being part of it.',
  },

  /** The large venue section with the map. It stays hidden until `name` is filled in. */
  venue: {
    name: '',
    address: [] as string[],
    text: '',
    travel: '',
    /** Used for both the embedded map and the directions button. */
    mapQuery: '',
    /** Placeholder photograph: replace it with your venue. */
    photo: photo('citypalace', 'The City Palace of Udaipur glowing above Lake Pichola in evening light', 1600, 910, '40% 50%'),
    credit: { text: 'City Palace: Jakub Hałun, CC BY-SA 4.0', href: 'https://commons.wikimedia.org/wiki/File:20191207_City_Palace,_Udaipur_1701_7325.jpg' },
  },

  closing: {
    text: 'We cannot wait to celebrate our special day with you.',
    sign: 'With Love,',
  },

  /** Optional: put a file in /public and name it here, e.g. './music.mp3'.
   *  Left empty, the site plays its own soft tanpura and plucked strings. */
  music: '',

  credits: [
    { text: 'Tree of life: palampore, Coromandel Coast, early 18th century. The Metropolitan Museum of Art, public domain', href: 'https://www.metmuseum.org/art/collection/search/75909' },
    { text: 'Umiya Mata temple, Unjha: Hirenraj1992, CC BY-SA 4.0', href: 'https://commons.wikimedia.org/wiki/File:Unjha_umiya_mandir.jpg' },
    { text: 'Photography: Unsplash and Pixabay contributors', href: 'https://unsplash.com' },
  ],
}
