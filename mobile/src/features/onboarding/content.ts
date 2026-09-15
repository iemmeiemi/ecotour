// Editorial content from the assigned Figma frame; not mock domain records.
export const onboardingSlides = [
  {
    id: 'discover', title: 'Discover Hidden Paths',
    description: 'Step away from the ordinary. Uncover pristine landscapes and trails known only to those who seek the authentic heartbeat of the earth.',
    image: require('../../../assets/entry/discover.png'), imageLabel: 'A traveler reading a map in the forest',
    crop: { width: '172.71%', height: '100%', left: '-53.56%', top: '-0.1%' },
  },
  {
    id: 'experience', title: 'Experience True Culture',
    description: 'Immerse yourself in the daily rhythms of local communities. Every journey is a chapter in a shared story of heritage and mutual respect.',
    image: require('../../../assets/entry/experience.png'), imageLabel: 'A glimpse of local culture and community life',
    crop: { width: '172.64%', height: '100%', left: '0%', top: '0%' },
  },
  {
    id: 'connect', title: 'Connect with Nature',
    description: 'Leave a positive footprint. Record your experiences in your digital journal and contribute directly to the preservation of the natural world.',
    image: require('../../../assets/entry/connect.png'), imageLabel: 'A quiet landscape inviting a connection with nature',
    crop: { width: '100%', height: '190.29%', left: '0%', top: '0%' },
  },
] as const;
