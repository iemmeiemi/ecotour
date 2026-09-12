export type CategorySlug = "coffee" | "culture" | "nature" | "food";

export type MissionPath = "hosted" | "self-guided";

export type ActivityStatus = "completed" | "booked" | "validated" | "cancelled" | "pending";

export type ImpactKind =
  | "economic"
  | "educational"
  | "cultural"
  | "environmental"
  | "social"
  | "capacity";

export interface Category {
  slug: CategorySlug;
  name: string;
  description: string;
  imageSrc: string;
}

export interface Community {
  slug: string;
  name: string;
  region: string;
  province: string;
  summary: string;
  imageSrc: string;
  familyCount: number;
  activeMissions: number;
  tags: string[];
  capacityNote?: string;
  seasonNote?: string;
  locationNarrative?: string;
  mapImageSrc?: string;
  coordinates?: string;
  accessNote?: string;
  mapEmbedSrc?: string;
}

export interface CommunityDiscovery {
  featured: {
    tag: string;
    title: string;
    detail: string;
    imageSrc: string;
    href: string;
    cta: string;
  };
  heritage: {
    title: string;
    detail: string;
    imageSrc: string;
  };
  trail: {
    title: string;
    detail: string;
    href: string;
    cta: string;
  };
}

export interface CommunityMissionSpotlight {
  missionSlug: string;
  title: string;
  summary: string;
  seasonLabel?: string;
  spotsLabel?: string;
  imageSrc?: string;
  primary?: boolean;
}

export interface CommunityExperienceSpotlight {
  experienceSlug: string;
  title: string;
  summary: string;
}

export interface CategoryShowcase {
  featured: {
    tags: string[];
    title: string;
    detail: string;
    imageSrc: string;
    href: string;
    cta: string;
  };
  sideStories: {
    title: string;
    detail: string;
    imageSrc: string;
  }[];
}

export interface CategoryMissionSpotlight {
  missionSlug: string;
  title: string;
  detail: string;
  topicTag: string;
  imageSrc: string;
}

export interface CategoryRegion {
  name: string;
  place: string;
  imageSrc: string;
  href: string;
  illustrative?: boolean;
}

export interface Collection {
  slug: string;
  name: string;
  summary: string;
  imageSrc: string;
  categorySlug: CategorySlug;
  missionSlugs: string[];
  communitySlugs: string[];
  durationLabel: string;
  focusLabel: string;
}

export interface Mission {
  slug: string;
  name: string;
  summary: string;
  narrative: string;
  imageSrc: string;
  detailImageSrc?: string;
  communitySlug: string;
  categorySlug: CategorySlug;
  durationLabel: string;
  tags: string[];
  quote?: string;
  quoteAttribution?: string;
  supportsSelfGuided: boolean;
  experienceSlugs: string[];
  selfGuidedNotes?: { title: string; detail: string; tone: "primary" | "accent" | "muted" }[];
}

export interface Host {
  id: string;
  name: string;
  title: string;
  bio: string;
  avatarSrc: string;
  verified: boolean;
  listingLabel?: string;
}

export interface ExperienceReview {
  initials: string;
  name: string;
  dateLabel: string;
  quote: string;
  imageSrcs?: string[];
}

export interface Experience {
  slug: string;
  name: string;
  summary: string;
  imageSrc: string;
  missionSlug: string;
  hostId: string;
  durationLabel: string;
  priceVnd: number;
  capacity: number;
  meetingPoint: string;
  checklist: string[];
  itinerary: { time: string; title: string; detail: string }[];
  isNew?: boolean;
  /** Checkout / booking display title */
  checkoutTitle?: string;
  locationLine?: string;
  heroTags?: string[];
  gallerySrcs?: string[];
  expectNarrative?: string;
  slotsLeftLabel?: string;
  pastTravelersLabel?: string;
  seasonTypeLabel?: string;
  communitySupportFeeVnd?: number;
  reviewSummary?: {
    rating: number;
    count: number;
    items: ExperienceReview[];
  };
}

export interface ImpactEvidence {
  id: string;
  kind: ImpactKind;
  label: string;
  detail: string;
  /** Illustrative demo value — not a verified real-world claim */
  illustrative: true;
}

export interface HistoryEntry {
  id: string;
  dateLabel: string;
  title: string;
  location: string;
  status: ActivityStatus;
  href?: string;
}

export interface EvolutionMilestone {
  id: string;
  dateLabel: string;
  title: string;
  detail: string;
  imageSrc?: string;
  verified?: boolean;
  upcoming?: boolean;
  /** Illustrative demo content */
  illustrative: true;
}

export interface PassportSummary {
  travelerName: string;
  memberSince: string;
  communitiesVisited: number;
  missionsCompleted: number;
  collectionsExplored: number;
  experiencesJoined: number;
  impactHighlights: ImpactEvidence[];
  impactScore: number;
  xp: number;
  xpLabel: string;
  xpToNext: number;
  levelLabel: string;
}

export interface CommunityUpdate {
  id: string;
  communitySlug: string;
  title: string;
  summary: string;
  dateLabel: string;
}

export interface SelfGuidedStep {
  id: string;
  title: string;
  detail: string;
  status: "available" | "in-progress" | "pending" | "completed";
}

export interface PassportMemory {
  id: string;
  title: string;
  caption: string;
  imageSrc: string;
  communityName: string;
}

export interface PriceLine {
  label: string;
  amountVnd: number;
  kind: "item" | "discount" | "total";
}

export interface BookingSnapshot {
  reference: string;
  dateLabel: string;
  timeLabel: string;
  guests: number;
  travelerName: string;
}

export interface JourneyProgress {
  title: string;
  communityName: string;
  completed: number;
  total: number;
  href: string;
}
