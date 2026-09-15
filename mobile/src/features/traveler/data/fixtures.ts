import type { JournalContent, ProfileExtras } from '../model';

// Figma sample records. These do not represent the signed-in user's bookings or achievements.
export const journalFixture: JournalContent = {
  weather: { celsius: 24, condition: 'Sunny' }, entries: [],
  recommendations: [
    { id: 'demo-vietnam-coffee', title: 'Vietnam Coffee Journey', category: 'Cultural Immersion', location: 'Ben Tre, Vietnam',
      description: 'Immerse yourself in riverside orchards, sustainable coconut craft workshops, and home-cooked family feasts.',
      image: { uri: 'https://www.figma.com/api/mcp/asset/635fcf30-3e8e-43b8-b432-fcf4e5ba1ad7.png' }, ecoXp: 45, treesPledged: null },
    { id: 'demo-sapa-trek', title: 'Sapa Trek & Plant a Tree', category: 'Conservation', location: 'Sapa Highlands',
      description: 'Leave a living green footprint. Hike ancient cloud trails guided by Black Hmong stewards and plant indigenous pine.',
      image: { uri: 'https://www.figma.com/api/mcp/asset/94b630f2-a39d-4b0a-87af-923156b770da.png' }, ecoXp: 80, treesPledged: 2 },
  ],
};
export const profileExtrasFixture: ProfileExtras = {
  memberSince: '2026-08', communityLabel: 'Hướng Phùng Pioneer', completenessPercent: 90,
  explorerLabel: 'Verified Explorer', activeBookings: 2, historyLogs: 18, passportBadges: 7,
};
