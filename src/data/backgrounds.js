/* The photo behind each answer of the questionnaire. File name in public/images: bg-<photo>.webp */

const fileName = city => city.toLowerCase().replace(/[^a-z]+/g, '-');

export const cityPhoto = city => fileName(city);

export const ANSWER_PHOTOS = {
  interests: {
    travel: 'train',
    nightlife: 'club',
    sports: 'running',
    football: 'football',
    padel: 'padel',
    music: 'concert',
    food: 'food',
    culture: 'museum',
    nature: 'hiking',
    people: 'friends',
    gaming: 'games',
    wellbeing: 'yoga',
  },
  budget: { u100: 'tent', '100-200': 'market', '200-350': 'bike', '350-500': 'restaurant', flex: 'plane' },
  freq: { weekend: 'road', twice: 'mountains', once: 'map', occasionally: 'boat' },
  group: { small: 'coffee', medium: 'campfire', large: 'festival', any: 'beach' },
  social: {
    communities: 'students',
    sports: 'volleyball',
    trips: 'trip',
    parties: 'party',
    similar: 'guitar',
    mix: 'crowd',
  },
  wellbeing: {
    routine: 'breakfast',
    people: 'sunset',
    stress: 'lake',
    lonely: 'talk',
    balance: 'library',
    discover: 'balloons',
  },
};

/* The panel covers the left of a computer screen, so photos move to the right. In these, the main thing
   is already at the right. */
export const KEEP_IN_PLACE = new Set([
  'florence',
  'paris',
  'barcelona',
  'split',
  'hiking',
  'students',
  'talk',
  'plane',
]);

export const OTHER_CITY_PHOTO = 'world';
