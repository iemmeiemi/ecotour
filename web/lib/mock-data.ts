import type {
  Category,
  CategoryMissionSpotlight,
  CategoryRegion,
  CategoryShowcase,
  Collection,
  Community,
  CommunityDiscovery,
  CommunityExperienceSpotlight,
  CommunityMissionSpotlight,
  CommunityUpdate,
  EvolutionMilestone,
  Experience,
  HistoryEntry,
  Host,
  ImpactEvidence,
  JourneyProgress,
  Mission,
  PassportMemory,
  PassportSummary,
  PriceLine,
  SelfGuidedStep,
  BookingSnapshot,
} from "./types";
import { routes } from "./routes";
import { stitchAssets } from "./stitch-assets";

export const categories: Category[] = [
  {
    slug: "coffee",
    name: "Coffee",
    description:
      "Coffee is more than a morning ritual. It's a complex agricultural ecosystem, a lifeline for indigenous communities, and a mirror reflecting local traditions. Explore the hands that cultivate the beans and the stories brewed into every cup.",
    imageSrc: stitchAssets.coffee,
  },
  {
    slug: "culture",
    name: "Culture",
    description: "Stories, craft, and living heritage shaped by people in place.",
    imageSrc: stitchAssets.culture,
  },
  {
    slug: "nature",
    name: "Nature",
    description: "Trails, highland ecosystems, and seasonal landscapes.",
    imageSrc: stitchAssets.nature,
  },
  {
    slug: "food",
    name: "Food",
    description: "Local kitchens, harvest tables, and everyday flavors.",
    imageSrc: stitchAssets.food,
  },
];

export const communities: Community[] = [
  {
    slug: "huong-phung",
    name: "Hướng Phùng",
    region: "Hướng Hóa District",
    province: "Quảng Trị",
    summary:
      "A mist-shrouded valley where Arabica coffee thrives under the canopy of ancient forests. Here, the Văn Kiều people are pioneering regenerative agriculture while preserving their deep-rooted cultural heritage.",
    imageSrc: stitchAssets.community,
    familyCount: 45,
    activeMissions: 12,
    tags: ["CoffeeHeritage", "Agroforestry"],
    capacityNote: "Open for visitors · illustrative capacity 18/week",
    seasonNote: "Coffee season now",
    locationNarrative:
      "Situated in the mountainous reaches of Quảng Trị province, this area benefits from a unique microclimate. The cool mists and fertile volcanic soil create perfect conditions for specialty Arabica, transforming a remote region into a quietly thriving agricultural hub.",
    mapImageSrc: stitchAssets.missionMap,
    coordinates: `16°43'12.0"N 106°34'45.2"E`,
    accessNote:
      "Situated in the Annamite Range near the Laos border. The community is accessible via the Ho Chi Minh Highway West, approximately 2 hours from Khe Sanh.",
    mapEmbedSrc:
      "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d122359.88636173256!2d106.49504565!3d16.6669931!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3140bf2b2207b855%3A0x7d6a5c10a40d6c1!2zSMaw4bubbmcgUGjDuW5nLCBIxrDhu5tuZyBIw7NhLCBRdeG6o25nIFRy4buLLCBWaWV0bmFt!5e0!3m2!1sen!2s!4v1715000000000!5m2!1sen!2s",
  },
  {
    slug: "hoi-an",
    name: "Hội An",
    region: "Central coast",
    province: "Quảng Nam",
    summary: "Lantern-lit streets and coastal foodways — used here as a journey chapter, not an ownership parent of Missions.",
    imageSrc: stitchAssets.food,
    familyCount: 120,
    activeMissions: 8,
    tags: ["LocalFood", "Heritage"],
  },
];

export const hosts: Host[] = [
  {
    id: "ms-lan",
    name: "Ms. Lan",
    title: "Local Steward",
    bio: "Ms. Lan has tended the terraced hills of Hướng Phùng for three decades. A pioneer in sustainable agroforestry in the region, she views coffee not just as a crop, but as a deep relationship with the soil and the morning mists.",
    avatarSrc: stitchAssets.checkoutHostLan,
    verified: true,
    listingLabel: "Ms. Lan's Family",
  },
  {
    id: "mr-long",
    name: "Mr. Long",
    title: "Farm Steward",
    bio: "Guides soil-health walks and organic cultivation practices on the family farm.",
    avatarSrc: stitchAssets.missionDetail,
    verified: true,
    listingLabel: "Mr. Long's Farm",
  },
  {
    id: "mr-khuang",
    name: "Mr. Khuong",
    title: "Family Host",
    bio: "Welcomes travelers into the harvest day with family processing and a shared meal.",
    avatarSrc: stitchAssets.experienceKhuang,
    verified: true,
    listingLabel: "Mr. Khuong's Family",
  },
];

export const missions: Mission[] = [
  {
    slug: "harvest-coffee",
    name: "Harvest Coffee in Hướng Phùng",
    summary: "Follow the journey of the bean from soil to cup in the central highlands.",
    narrative:
      "Participate in the delicate process of harvesting Arabica beans in a region uniquely suited for their cultivation. You'll understand the meticulous effort required before a single bean is ever roasted.",
    imageSrc: stitchAssets.mission,
    detailImageSrc: stitchAssets.missionDetail,
    communitySlug: "huong-phung",
    categorySlug: "coffee",
    durationLabel: "4 hrs",
    tags: ["Agroforestry", "SlowFood", "FairTrade"],
    quote: "To understand the coffee of Hướng Phùng is to understand the resilience of the soil and the patience of the people who tend it.",
    quoteAttribution: "The Meaning",
    supportsSelfGuided: true,
    experienceSlugs: ["morning-harvest-ms-lan", "working-day-mr-long", "harvesting-khuang"],
    selfGuidedNotes: [
      { title: "Timing", detail: "6 AM - 9 AM for optimal light.", tone: "primary" },
      { title: "Selection", detail: "Pick only deep crimson cherries.", tone: "accent" },
      { title: "Navigation", detail: "Stay on marked paths.", tone: "muted" },
    ],
  },
  {
    slug: "pottery-workshop",
    name: "Pottery Workshop in Hội An",
    summary: "Shape clay with a master artisan and learn how coastal craft traditions travel through generations.",
    narrative: "An intimate look at traditional forming methods passed down through families.",
    imageSrc: stitchAssets.culture,
    communitySlug: "hoi-an",
    categorySlug: "culture",
    durationLabel: "3 hrs",
    tags: ["Craft", "Heritage"],
    supportsSelfGuided: false,
    experienceSlugs: [],
  },
  {
    slug: "trail-maintenance",
    name: "Trail Maintenance in Cúc Phương",
    summary: "Help keep forest corridors open while learning about wildlife and habitat care.",
    narrative: "A contribution-oriented mission focused on shared stewardship of trail networks.",
    imageSrc: stitchAssets.nature,
    communitySlug: "huong-phung",
    categorySlug: "nature",
    durationLabel: "5 hrs",
    tags: ["Conservation", "Active"],
    supportsSelfGuided: true,
    experienceSlugs: [],
  },
  {
    slug: "morning-cupping",
    name: "Morning Cupping in Hướng Phùng",
    summary: "Taste the day’s harvest with local stewards and learn how altitude and shade shape the cup.",
    narrative:
      "A quieter companion to harvest work: cupping is how growers read their own crop. This Mission can appear in more than one Collection without belonging to any of them.",
    imageSrc: stitchAssets.missionDetail,
    communitySlug: "huong-phung",
    categorySlug: "coffee",
    durationLabel: "2 hrs",
    tags: ["Coffee", "Tasting"],
    supportsSelfGuided: true,
    experienceSlugs: [],
  },
];

export const collections: Collection[] = [
  {
    slug: "vietnam-coffee-journey",
    name: "Vietnam Coffee Journey",
    summary:
      "Follow the bean from the misty highlands to the cup. Meet the farmers pioneering sustainable agroforestry.",
    imageSrc: stitchAssets.collection,
    categorySlug: "coffee",
    missionSlugs: ["harvest-coffee", "morning-cupping"],
    communitySlugs: ["huong-phung"],
    durationLabel: "7–10 Days",
    focusLabel: "Agroforestry",
  },
  {
    slug: "coastal-foraging",
    name: "Coastal Foraging",
    summary: "Discover the hidden bounty of the shorelines with expert local guides and prepare your own feast.",
    imageSrc: stitchAssets.coastal,
    categorySlug: "food",
    missionSlugs: ["pottery-workshop"],
    communitySlugs: ["hoi-an"],
    durationLabel: "3–5 Days",
    focusLabel: "Local Food",
  },
];

export const experiences: Experience[] = [
  {
    slug: "morning-harvest-ms-lan",
    name: "Harvest Coffee",
    checkoutTitle: "Morning Harvest Coffee with Ms. Lan's Family",
    summary: "An intimate look at traditional harvesting methods passed down through three generations.",
    imageSrc: stitchAssets.checkoutSummary,
    gallerySrcs: [stitchAssets.checkoutHero1, stitchAssets.checkoutHero2],
    locationLine: "Hướng Phùng · Coffee Highlands",
    heroTags: ["Coffee", "Working", "Seasonal"],
    expectNarrative:
      "We start before dawn to catch the mist rolling off the Annamite Range. You'll learn the delicate art of selective picking, understanding exactly which cherries hold the complex sugars that define specialty coffee. This is tactile, slow work that connects you directly to the rhythms of the farm.",
    slotsLeftLabel: "Limited (2 slots left today)",
    pastTravelersLabel: "48 guests have joined",
    seasonTypeLabel: "Seasonal (Oct - Dec)",
    communitySupportFeeVnd: 125_000,
    reviewSummary: {
      rating: 4.9,
      count: 128,
      items: [
        {
          initials: "SM",
          name: "Sarah M.",
          dateLabel: "Oct 2024",
          quote: "An unforgettable morning with Ms. Lan. The coffee was incredible!",
          imageSrcs: [stitchAssets.checkoutReview1, stitchAssets.checkoutReview2],
        },
        {
          initials: "DL",
          name: "David L.",
          dateLabel: "Oct 2024",
          quote: "So much more than a tour. Highly recommend.",
        },
        {
          initials: "EP",
          name: "Elena P.",
          dateLabel: "Oct 2024",
          quote: "Deeply meaningful connection to the land.",
        },
      ],
    },
    missionSlug: "harvest-coffee",
    hostId: "ms-lan",
    durationLabel: "3 hrs",
    priceVnd: 1_150_000,
    capacity: 5,
    meetingPoint: "Khe Sanh Market Square",
    checklist: [
      "Sturdy, closed-toe boots (terrain can be slippery).",
      "Light, long-sleeved layers for the cool morning and bugs.",
      "Reusable water bottle.",
    ],
    itinerary: [
      {
        time: "05:30",
        title: "Arrival & Briefing",
        detail: "Meet at the square for local tea and an overview of the day's harvest goals.",
      },
      {
        time: "06:00",
        title: "The Terraces",
        detail: "Trek up into the misty hills alongside Ms. Lan's family.",
      },
      {
        time: "07:30",
        title: "Harvesting",
        detail: "Hands-on selective cherry picking, learning the visual cues of perfect ripeness.",
      },
    ],
  },
  {
    slug: "working-day-mr-long",
    name: "A working day",
    summary: "Get your hands dirty and learn the science of soil health and organic coffee cultivation.",
    imageSrc: stitchAssets.experienceLong,
    missionSlug: "harvest-coffee",
    hostId: "mr-long",
    durationLabel: "4 hrs",
    priceVnd: 1_275_000,
    capacity: 3,
    meetingPoint: "Mr. Long's Farm gate",
    checklist: ["Closed shoes", "Sun hat", "Reusable bottle"],
    itinerary: [
      { time: "08:00", title: "Farm walk", detail: "Soil, shade trees, and seasonal rhythm." },
      { time: "10:00", title: "Hands-on plot", detail: "Selective picking practice with the host." },
    ],
  },
  {
    slug: "harvesting-khuang",
    name: "Harvesting Coffee",
    summary:
      "Join Mr. Khuong's family in the fields to assist with peak coffee harvest, process, and share a local meal.",
    imageSrc: stitchAssets.experienceKhuang,
    missionSlug: "harvest-coffee",
    hostId: "mr-khuang",
    durationLabel: "5 hrs",
    priceVnd: 1_400_000,
    capacity: 4,
    isNew: true,
    meetingPoint: "Village crossroads",
    checklist: ["Closed shoes", "Light jacket"],
    itinerary: [
      { time: "06:30", title: "Meet the family", detail: "Orientation and harvest goals." },
      { time: "07:00", title: "Field work", detail: "Selective picking and sorting." },
    ],
  },
];

export const impactEvidence: ImpactEvidence[] = [
  {
    id: "impact-1",
    kind: "economic",
    label: "1 local household supported",
    detail: "Illustrative demo outcome linked to hosted participation — not a verified claim.",
    illustrative: true,
  },
  {
    id: "impact-2",
    kind: "cultural",
    label: "4 hours cultural exchange",
    detail: "Illustrative exchange time recorded for the demo traveler journey.",
    illustrative: true,
  },
  {
    id: "impact-3",
    kind: "environmental",
    label: "12 kg Arabica harvested (demo)",
    detail: "Shown as evidence-style impact, separate from XP progression.",
    illustrative: true,
  },
];

export const historyEntries: HistoryEntry[] = [
  {
    id: "h1",
    dateLabel: "August 2026",
    title: "Harvest Coffee",
    location: "Hướng Phùng",
    status: "completed",
    href: routes.missionComplete("harvest-coffee"),
  },
  {
    id: "h2",
    dateLabel: "August 2026",
    title: "Experience with Ms. Lan",
    location: "Local Workshop",
    status: "booked",
    href: routes.booking("demo-confirmed"),
  },
  {
    id: "h3",
    dateLabel: "July 2026",
    title: "Coastal Cleanup Initiative",
    location: "Northern Shores",
    status: "validated",
  },
];

export const evolutionMilestones: EvolutionMilestone[] = [
  {
    id: "e1",
    dateLabel: "Dec 2024",
    title: "First Shade-Grown Harvest",
    detail:
      "The community successfully harvested their first full crop grown entirely under the new native canopy, improving soil moisture retention by 40%.",
    illustrative: true,
  },
  {
    id: "e2",
    dateLabel: "Mar 2025",
    title: "Heritage Trail Restored",
    detail:
      "Local youth completed the clearing and mapping of the historic trading route, creating a new self-guided trek for visitors.",
    illustrative: true,
  },
  {
    id: "e3",
    dateLabel: "Nov 2025",
    title: "Solar Drying Facility",
    detail:
      "Installation of community-managed solar drying beds, ensuring consistent coffee quality regardless of late-season rains.",
    illustrative: true,
  },
  {
    id: "e4",
    dateLabel: "Aug 2026 (Target)",
    title: "3 New Hosts Trained",
    detail: "Goal to certify three more local families to host immersive cultural and agricultural experiences.",
    upcoming: true,
    illustrative: true,
  },
];

export const communityDiscoveries: Record<string, CommunityDiscovery> = {
  "huong-phung": {
    featured: {
      tag: "Agroforestry",
      title: "The Shade-Grown Arabica",
      detail:
        "Explore the sustainable practices that make Hướng Phùng coffee distinct, grown under the protective canopy of indigenous trees.",
      imageSrc: stitchAssets.communityAgroforestry,
      href: routes.mission("harvest-coffee"),
      cta: "Explore the process",
    },
    heritage: {
      title: "Van Kieu Heritage",
      detail: "Discover the architectural and cultural traditions preserved in the valley.",
      imageSrc: stitchAssets.communityHeritage,
    },
    trail: {
      title: "The Cloud Pass",
      detail:
        "Trek the ancient trails that connect the high-altitude farms, offering panoramic views of the Annamite Range.",
      href: routes.mission("trail-maintenance"),
      cta: "View Trail Map",
    },
  },
};

export const communityMissionSpotlights: Record<string, CommunityMissionSpotlight[]> = {
  "huong-phung": [
    {
      missionSlug: "harvest-coffee",
      title: "Assist the Autumn Coffee Harvest",
      summary:
        "Join local families to carefully select and pick the ripest cherries, learning the strict quality standards of specialty grade coffee.",
      seasonLabel: "Harvest Season",
      spotsLabel: "2/5 needed",
      primary: true,
    },
    {
      missionSlug: "trail-maintenance",
      title: "Reforestation Buffer Zone",
      summary: "Help plant native shade trees to protect the watershed.",
      imageSrc: stitchAssets.communityReforest,
    },
  ],
};

export const communityExperienceSpotlights: Record<string, CommunityExperienceSpotlight> = {
  "huong-phung": {
    experienceSlug: "morning-harvest-ms-lan",
    title: "A Day with Ms. Lan",
    summary:
      '"We don\'t just grow coffee; we tend to the forest that allows the coffee to grow." Spend a day learning the traditional roasting methods over an open fire.',
  },
};

export const categoryShowcases: Record<string, CategoryShowcase> = {
  coffee: {
    featured: {
      tags: ["Collection", "#Robusta"],
      title: "Vietnam Coffee Journey",
      detail:
        "Trace the legacy of robusta cultivation from the Central Highlands to historic cafe culture in Hanoi.",
      imageSrc: stitchAssets.categoryCoffeeBeans,
      href: routes.collection("vietnam-coffee-journey"),
      cta: "Explore Collection",
    },
    sideStories: [
      {
        title: "The Art of Processing",
        detail: "Washed vs. Natural methods explained.",
        imageSrc: stitchAssets.categoryCoffeeCup,
      },
      {
        title: "Women in Coffee",
        detail: "Cooperatives changing the landscape.",
        imageSrc: stitchAssets.categoryCoffeeWomen,
      },
    ],
  },
};

export const categoryMissionSpotlights: Record<string, CategoryMissionSpotlight[]> = {
  coffee: [
    {
      missionSlug: "harvest-coffee",
      title: "Harvest Coffee Experience",
      detail:
        "Join local farmers during the peak harvest season. Learn selective picking techniques and understand the initial processing stages firsthand.",
      topicTag: "Harvest",
      imageSrc: stitchAssets.categoryMissionSort,
    },
    {
      missionSlug: "morning-cupping",
      title: "Sensory Cupping Lab",
      detail:
        "Develop your palate with a cooperative-led cupping session. Learn to identify regional notes from cacao to bright citrus.",
      topicTag: "Tasting",
      imageSrc: stitchAssets.categoryMissionCupping,
    },
  ],
};

/** Coffee category regions — only Hướng Phùng is a real Community object. */
export const categoryRegions: Record<string, CategoryRegion[]> = {
  coffee: [
    {
      name: "Đắk Lắk",
      place: "Buôn Ma Thuột",
      imageSrc: stitchAssets.regionDakLak,
      href: "/communities",
      illustrative: true,
    },
    {
      name: "Lâm Đồng",
      place: "Cầu Đất",
      imageSrc: stitchAssets.regionLamDong,
      href: "/communities",
      illustrative: true,
    },
    {
      name: "Gia Lai",
      place: "Pleiku / Chư Sê",
      imageSrc: stitchAssets.regionGiaLai,
      href: "/communities",
      illustrative: true,
    },
    {
      name: "Sơn La",
      place: "Mai Sơn",
      imageSrc: stitchAssets.regionSonLa,
      href: "/communities",
      illustrative: true,
    },
    {
      name: "Kon Tum",
      place: "Măng Đen",
      imageSrc: stitchAssets.regionKonTum,
      href: "/communities",
      illustrative: true,
    },
    {
      name: "Quảng Trị",
      place: "Hướng Phùng",
      imageSrc: stitchAssets.regionQuangTri,
      href: routes.community("huong-phung"),
    },
  ],
};

export const passportSummary: PassportSummary = {
  travelerName: "Mai Nguyen",
  memberSince: "2026",
  communitiesVisited: 12,
  missionsCompleted: 8,
  collectionsExplored: 3,
  experiencesJoined: 8,
  impactHighlights: impactEvidence,
  impactScore: 850,
  xp: 2400,
  xpLabel: "2.4k",
  xpToNext: 600,
  levelLabel: "Level 4 · Highland Explorer",
};

export const communityUpdates: CommunityUpdate[] = [
  {
    id: "u1",
    communitySlug: "huong-phung",
    title: "New processing facility opens in Hướng Phùng.",
    summary: "Illustrative community evolution update for the discovery feed.",
    dateLabel: "Today",
  },
  {
    id: "u2",
    communitySlug: "hoi-an",
    title: "Bát Tràng artisans report 20% increase in direct sales.",
    summary: "Illustrative craft-economy update shown for discovery storytelling.",
    dateLabel: "Last Week",
  },
  {
    id: "u3",
    communitySlug: "huong-phung",
    title: "Cúc Phương trail restoration project hits milestone.",
    summary: "Illustrative conservation milestone for the community evolution strip.",
    dateLabel: "2 Weeks Ago",
  },
];

export const selfGuidedSteps: SelfGuidedStep[] = [
  {
    id: "s1",
    title: "Arrive at the terrace overlook",
    detail: "Find the marked meeting board near the village path. No booking is required for this path.",
    status: "completed",
  },
  {
    id: "s2",
    title: "Walk the harvest rows",
    detail: "Observe ripeness cues with a local steward if one is present, or follow the printed field notes.",
    status: "in-progress",
  },
  {
    id: "s3",
    title: "Record a field note",
    detail: "Write what you noticed about soil, shade, and picking. Verification method is confirmed on site — not a fixed app technology.",
    status: "available",
  },
  {
    id: "s4",
    title: "Confirm participation",
    detail: "Completion is recorded when participation is verified. This is not a booking confirmation.",
    status: "pending",
  },
];

export const passportMemories: PassportMemory[] = [
  {
    id: "m1",
    title: "Morning mist over the terraces",
    caption: "A selected memory from Harvest Coffee — not a full activity log.",
    imageSrc: stitchAssets.mission,
    communityName: "Hướng Phùng",
  },
  {
    id: "m2",
    title: "Cupping table",
    caption: "The day’s harvest, tasted with the family.",
    imageSrc: stitchAssets.missionDetail,
    communityName: "Hướng Phùng",
  },
  {
    id: "m3",
    title: "Roast smoke at dusk",
    caption: "A quiet close to the working day.",
    imageSrc: stitchAssets.collectionGallery,
    communityName: "Hướng Phùng",
  },
];

export const journeyProgress: JourneyProgress = {
  title: "Vietnam Coffee Journey",
  communityName: "Hướng Phùng",
  completed: 1,
  total: 2,
  href: routes.collection("vietnam-coffee-journey"),
};

export const coffeeStories = [
  {
    title: "The Art of Roasting",
    summary: "Learn the nuances of temperature and time.",
    imageSrc: stitchAssets.coffeeRoast,
  },
  {
    title: "Sustainable Farming Practices",
    summary: "How agroforestry is changing the landscape.",
    imageSrc: stitchAssets.coffeeFarm,
  },
  {
    title: "Cupping 101",
    summary: "Develop your palate like a professional.",
    imageSrc: stitchAssets.coffeeCupping,
  },
] as const;

export const checkoutPriceLines: PriceLine[] = [
  { label: "Experience · 2 guests", amountVnd: 2_300_000, kind: "item" },
  { label: "Season voucher", amountVnd: -150_000, kind: "discount" },
  { label: "Total", amountVnd: 2_150_000, kind: "total" },
];

export const demoBooking: BookingSnapshot = {
  reference: "ECO-A892-XT",
  dateLabel: "Thursday, Oct 24, 2026",
  timeLabel: "05:30 AM – 11:00 AM",
  guests: 2,
  travelerName: "Guest traveler",
};

export function getCategory(slug: string) {
  return categories.find((c) => c.slug === slug);
}

export function getCommunity(slug: string) {
  return communities.find((c) => c.slug === slug);
}

export function getCollection(slug: string) {
  return collections.find((c) => c.slug === slug);
}

export function getMission(slug: string) {
  return missions.find((m) => m.slug === slug);
}

export function getExperience(slug: string) {
  return experiences.find((e) => e.slug === slug);
}

export function getHost(id: string) {
  return hosts.find((h) => h.id === id);
}

export function missionsForCollection(collection: Collection) {
  return collection.missionSlugs
    .map((slug) => getMission(slug))
    .filter((m): m is Mission => Boolean(m));
}

export function experiencesForMission(mission: Mission) {
  return mission.experienceSlugs
    .map((slug) => getExperience(slug))
    .filter((e): e is Experience => Boolean(e));
}

export function communitiesForCategory(slug: string) {
  const communitySlugs = new Set(
    missions.filter((mission) => mission.categorySlug === slug).map((mission) => mission.communitySlug),
  );
  return communities.filter((community) => communitySlugs.has(community.slug));
}

export function missionsForCategory(slug: string) {
  return missions.filter((mission) => mission.categorySlug === slug);
}

export function collectionsForCategory(slug: string) {
  return collections.filter((collection) => collection.categorySlug === slug);
}

export function formatVnd(amount: number) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(amount);
}
