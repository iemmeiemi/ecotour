import { useMemo, useState } from 'react';
import { Alert, Image, Pressable, ScrollView, Share, StyleSheet, View, type ImageSourcePropType } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import ArrowRight from 'lucide-react-native/icons/arrow-right';
import Camera from 'lucide-react-native/icons/camera';
import CalendarDays from 'lucide-react-native/icons/calendar-days';
import Compass from 'lucide-react-native/icons/compass';
import HandHeart from 'lucide-react-native/icons/hand-heart';
import Info from 'lucide-react-native/icons/info';
import Languages from 'lucide-react-native/icons/languages';
import Leaf from 'lucide-react-native/icons/leaf';
import MapPin from 'lucide-react-native/icons/map-pin';
import Share2 from 'lucide-react-native/icons/share-2';
import ShieldCheck from 'lucide-react-native/icons/shield-check';
import Ticket from 'lucide-react-native/icons/ticket';
import UsersRound from 'lucide-react-native/icons/users-round';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText, Button, Feedback, Loading } from '../../components/ui';
import { Icon, IconButton } from '../../components/ui/icon';
import { ConnectivityNotice, DataFreshness } from '../../components/ui/connectivity';
import { useRuntime } from '../../providers/session';
import { errorMessage } from '../../services/api/errors';
import type { MissionDto } from '../../services/api/dto';
import { theme } from '../../theme/tokens';

type Tab = 'explore' | 'private';
type Source = 'api' | 'mock';
type MissionCard = {
  id: string;
  title: string;
  description: string | null;
  status: string;
  source: Source;
  location: string;
  season: string | null;
  mode: string;
  footer: string;
  image: ImageSourcePropType;
};

const figmaExploreHero = { uri: 'https://www.figma.com/api/mcp/asset/d361c17d-db1f-4dd7-87e7-74b09177d2fc.png' };
const figmaPrivateHero = { uri: 'https://www.figma.com/api/mcp/asset/b05b48b7-9239-4a48-9092-f9d8d0326999.png' };
const figmaPrivateTour = { uri: 'https://www.figma.com/api/mcp/asset/9ca5d8dc-57cf-460c-8535-e977915d6bac.png' };
const figmaRoasting = { uri: 'https://www.figma.com/api/mcp/asset/9119821f-c440-4bb9-bbe6-b349d7b00342.png' };
const seededCoffeeCollectionId = 'd4444444-4444-4444-8444-444444444444';

const mockMission: MissionCard = {
  id: 'mock-cau-dat-roasting',
  title: 'Artisanal Coffee Roasting',
  description: 'Learn the craft of transforming raw green beans through wood-fire cast iron and small-batch roasting methods.',
  status: 'SAMPLE',
  source: 'mock',
  location: 'Cau Dat',
  season: null,
  mode: 'Self-guided',
  footer: 'Self-guided field directions',
  image: figmaRoasting,
};

export function CollectionDetailScreen() {
  const params = useLocalSearchParams<{ id?: string; tab?: string }>();
  const collectionId = typeof params.id === 'string' && params.id ? params.id : seededCoffeeCollectionId;
  const initialTab: Tab = params.tab === 'private-tour' ? 'private' : 'explore';
  const [tab, setTab] = useState<Tab>(initialTab);
  const { api } = useRuntime();
  const collection = useQuery({ queryKey: ['public', 'collections', collectionId], queryFn: ({ signal }) => api.collection(collectionId, signal) });
  const links = useQuery({ queryKey: ['public', 'collections', collectionId, 'missions'], queryFn: ({ signal }) => api.collectionMissions(collectionId, signal), enabled: collection.isSuccess });
  const missions = useQuery({ queryKey: ['public', 'missions'], queryFn: ({ signal }) => api.missions(signal), enabled: links.isSuccess });
  const missionCards = useMemo(() => toMissionCards(links.data ?? [], missions.data ?? []), [links.data, missions.data]);
  const allCards = missionCards.length ? [...missionCards, mockMission] : [mockMission];
  const loading = collection.isPending || links.isPending || missions.isPending;
  const error = collection.error ?? links.error ?? missions.error;
  const exploreCount = allCards.length;

  return <SafeAreaView style={local.screen}>
    <View style={local.topBar}>
      <IconButton icon={ArrowLeft} label="Go back" onPress={() => router.canGoBack() ? router.back() : router.replace('/explore')} />
      <AppText style={local.topTitle}>Collection</AppText>
      <IconButton icon={Share2} label="Share collection" disabled={!collection.data} onPress={() => { void Share.share({ message: `${collection.data?.name}\necotour-alpha://collections/${encodeURIComponent(collectionId)}` }).catch(() => Alert.alert('Unable to share collection', 'Please try again.')); }} />
    </View>
    <ScrollView contentContainerStyle={local.content} keyboardShouldPersistTaps="handled">
      <Hero tab={tab} exploreCount={exploreCount} />
      <View style={local.narrative}>
        <View style={local.kickerRow}>
          <View style={local.kickerDot} />
          <AppText style={local.kicker}>ECOTOUR COLLECTION</AppText>
          <SourcePill label="API" source="api" />
        </View>
        <AppText style={local.title}>{collection.data?.name ?? 'Tracing the Coffee Bean'}</AppText>
        <AppText style={local.summary}>{collection.data?.description ?? 'From soil to cup. Discover the narrative of the hands behind every brew.'}</AppText>
        <View style={local.attribution}>
          <Meta icon={Leaf} label="Curated sustainable journey" source="mock" />
          <AppText style={local.updated}>Updated Fall 2026</AppText>
        </View>
        <ConnectivityNotice />
        {collection.dataUpdatedAt > 0 && <DataFreshness updatedAt={collection.dataUpdatedAt} fetching={collection.isFetching || links.isFetching || missions.isFetching} stale={collection.isStale} />}
      </View>
      <View style={local.tabs}>
        <TabButton title="Explore" count={exploreCount} selected={tab === 'explore'} onPress={() => setTab('explore')} />
        <TabButton title="Private Tour" count={1} selected={tab === 'private'} onPress={() => setTab('private')} />
      </View>
      {loading && <Loading />}
      {error && <Feedback title="Unable to load collection" message={errorMessage(error)} retry={() => { void collection.refetch(); void links.refetch(); void missions.refetch(); }} />}
      {!loading && !error && (tab === 'explore' ? <ExploreTab missions={allCards} apiCount={missionCards.length} /> : <PrivateTourTab />)}
    </ScrollView>
  </SafeAreaView>;
}

function Hero({ tab, exploreCount }: { tab: Tab; exploreCount: number }) {
  const image = tab === 'private' ? figmaPrivateHero : figmaExploreHero;
  return <View style={local.hero}>
    <Image source={image} style={StyleSheet.absoluteFill} resizeMode="cover" accessibilityLabel="Coffee collection hero from Figma URL" />
    <View style={local.heroShade} />
    <View style={local.heroBadges}>
      <GlassBadge icon={Camera} title="Field Chronicle · Huong Phung & Cau Dat" source="mock" wide />
      <GlassBadge title={tab === 'private' ? '2 Regions · 1 Private Tour' : `2 Regions · ${exploreCount} Missions`} source="mock" />
    </View>
  </View>;
}

function ExploreTab({ missions, apiCount }: { missions: MissionCard[]; apiCount: number }) {
  return <View style={local.tabContent}>
    <View style={local.sectionHeader}>
      <AppText style={local.sectionLabel}>MISSIONS IN THIS COLLECTION</AppText>
      <AppText style={local.muted}>Flexible sequence</AppText>
    </View>
    {missions.map(card => <MissionCollectionCard key={card.id} card={card} />)}
    <Notice icon={Info} copy={`Real data: ${apiCount} mission link${apiCount === 1 ? '' : 's'} from API. Sample: image URLs, locations, season tags, participation modes, and the Cau Dat card until backend exposes those fields.`} />
  </View>;
}

function PrivateTourTab() {
  return <View style={local.tabContent}>
    <View style={local.sectionHeader}>
      <AppText style={local.sectionLabel}>CURATED PRIVATE ITINERARY</AppText>
      <Meta icon={ShieldCheck} label="Local Buddy Included" source="mock" />
    </View>
    <View style={local.tourCard}>
      <View style={local.tourImage}>
        <Image source={figmaPrivateTour} style={StyleSheet.absoluteFill} resizeMode="cover" accessibilityLabel="Private coffee tour from Figma URL" />
        <LocationBadge title="Huong Phung, Quang Tri" />
        <View style={local.tourRibbon}>
          <Icon icon={CalendarDays} size={13} color="#fff" />
          <AppText style={local.ribbonText}>2 days · Private tour · Dedicated local buddy</AppText>
        </View>
      </View>
      <View style={local.cardBody}>
        <SourcePill label="sample private tour" source="mock" />
        <AppText style={local.cardTitle}>A Coffee Journey in Huong Phung</AppText>
        <AppText style={local.cardCopy}>Immerse yourself for <AppText style={local.boldInline}>2 days</AppText> alongside local growers: explore heritage Arabica hills, enjoy low-impact camping in the misty valley, and experience wet cherry processing firsthand.</AppText>
        <View style={local.highlights}>
          <Highlight icon={UsersRound} text="Private group of 2-6 guests" />
          <Highlight icon={Languages} text="Guide buddy & translation support" />
        </View>
        <View style={local.priceRow}>
          <View style={local.priceCopy}>
            <AppText style={local.eyebrow}>JOURNEY PRICE</AppText>
            <View style={local.priceLine}>
              <Icon icon={Ticket} size={14} color={theme.entry.deep} />
              <AppText style={local.price}>Select dates to view pricing</AppText>
            </View>
          </View>
          <Button title="Tour unavailable" disabled onPress={() => undefined} trailing={<Icon icon={ArrowRight} color="#fff" size={15} />} style={local.smallButton} textStyle={local.smallButtonText} />
        </View>
      </View>
    </View>
    <Notice icon={HandHeart} title="Commitment to Local Culture & Community Value" copy="Sample copy: every private tour is operated directly by Huong Phung cooperative members in collaboration with EcoTour, bypassing commercial middle-tier agencies." />
  </View>;
}

function MissionCollectionCard({ card }: { card: MissionCard }) {
  return <View style={local.missionCard}>
    <View style={local.cardImage}>
      <Image source={card.image} style={StyleSheet.absoluteFill} resizeMode="cover" accessibilityLabel={card.title} />
      <LocationBadge title={card.location} />
      {card.season && <View style={local.season}><AppText style={local.seasonText}>{card.season}</AppText></View>}
    </View>
    <View style={local.cardBody}>
      <View style={local.cardTitleRow}>
        <AppText style={local.cardTitle}>{card.title}</AppText>
        <SourcePill label={card.source === 'api' ? 'API' : 'sample'} source={card.source} />
      </View>
      <AppText style={local.cardCopy}>{card.description ?? 'Community has not added a mission description yet.'}</AppText>
      <View style={local.modeBox}>
        <Icon icon={Compass} size={16} color={theme.entry.forest} />
        <View style={local.flex}>
          <AppText style={local.modeTitle}>Participation mode:</AppText>
          <AppText style={local.modeText}>{card.mode}</AppText>
        </View>
      </View>
      <View style={local.actionRow}>
        <AppText style={local.muted}>{card.footer}</AppText>
        <Button title="View Mission" onPress={() => card.source === 'api' ? router.push({ pathname: '/missions/[id]', params: { id: card.id } }) : undefined} trailing={<Icon icon={ArrowRight} color="#fff" size={15} />} style={local.smallButton} textStyle={local.smallButtonText} disabled={card.source !== 'api'} />
      </View>
    </View>
  </View>;
}

function TabButton({ title, count, selected, onPress }: { title: string; count: number; selected: boolean; onPress: () => void }) {
  return <Pressable accessibilityRole="tab" accessibilityLabel={`${title} ${count}`} accessibilityState={{ selected }} onPress={onPress} style={local.tabButton}>
    <AppText style={[local.tabText, selected && local.selectedTabText]}>{title}</AppText>
    <View style={[local.countPill, selected && local.selectedCountPill]}><AppText style={[local.countText, selected && local.selectedCountText]}>{count}</AppText></View>
    {selected && <View style={local.tabIndicator} />}
  </Pressable>;
}

function SourcePill({ label, source }: { label: string; source: Source }) {
  return <View style={[local.sourcePill, source === 'mock' && local.mockPill]}><AppText style={[local.sourceText, source === 'mock' && local.mockText]}>{label}</AppText></View>;
}

function GlassBadge({ icon, title, source, wide = false }: { icon?: typeof Camera; title: string; source: Source; wide?: boolean }) {
  return <View style={[local.glassBadge, wide && local.wideGlassBadge]}>
    {icon && <Icon icon={icon} color="#fff" size={12} />}
    <AppText style={local.glassText}>{title}{source === 'mock' ? ' · sample' : ''}</AppText>
  </View>;
}

function LocationBadge({ title }: { title: string }) {
  return <View style={local.locationBadge}>
    <Icon icon={MapPin} color="#c85a32" size={12} />
    <AppText style={local.locationText}>{title}</AppText>
  </View>;
}

function Meta({ icon, label, source }: { icon: typeof Leaf; label: string; source: Source }) {
  return <View style={local.meta}><Icon icon={icon} size={14} color={theme.entry.forest} /><AppText style={local.metaText}>{label}{source === 'mock' ? ' · sample' : ''}</AppText></View>;
}

function Highlight({ icon, text }: { icon: typeof UsersRound; text: string }) {
  return <View style={local.highlight}><Icon icon={icon} color={theme.entry.forest} size={16} /><AppText style={local.highlightText}>{text}</AppText></View>;
}

function Notice({ icon, title, copy }: { icon: typeof Info; title?: string; copy: string }) {
  return <View style={local.notice}>
    <Icon icon={icon} size={17} color={theme.entry.forest} />
    <View style={local.noticeCopy}>
      {title && <AppText style={local.noticeTitle}>{title}</AppText>}
      <AppText style={local.noticeText}>{copy}</AppText>
    </View>
  </View>;
}

function toMissionCards(links: { missionId: string; sortOrder: number | null; missionTitle: string; missionStatus: string }[], missions: MissionDto[]): MissionCard[] {
  const byId = new Map(missions.map(mission => [mission.id, mission]));
  return [...links].sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999)).map((link, index) => {
    const mission = byId.get(link.missionId);
    return {
      id: link.missionId,
      title: mission?.title ?? link.missionTitle,
      description: mission?.description ?? 'Hand-pick ripe cherries across mist-covered slopes and discover agroforestry practices alongside farming families.',
      status: link.missionStatus,
      source: 'api' as const,
      location: index === 0 ? 'Huong Phung, Quang Tri' : 'Vietnam highlands',
      season: index === 0 ? 'Current season' : 'Open trail',
      mode: index === 0 ? 'Self-guided · Hosted experience available' : 'Self-guided',
      footer: 'Complete to earn Badge & XP',
      image: figmaExploreHero,
    };
  });
}

const local = StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: theme.entry.background },
  topBar: { minHeight: 56, paddingHorizontal: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#f9faf6', borderBottomWidth: 1, borderBottomColor: theme.entry.border },
  topTitle: { fontFamily: 'SourceSerif4_600SemiBold', color: '#1c2420', fontSize: 16, lineHeight: 24 },
  content: { paddingBottom: 64, backgroundColor: theme.entry.background },
  hero: { height: 220, overflow: 'hidden', backgroundColor: '#f0f2eb' },
  heroShade: { ...StyleSheet.absoluteFill, backgroundColor: '#00000030' },
  heroBadges: { position: 'absolute', left: 16, right: 16, bottom: 12, flexDirection: 'row', gap: 8, justifyContent: 'space-between', alignItems: 'flex-end' },
  glassBadge: { minHeight: 43, maxWidth: '38%', borderRadius: 999, backgroundColor: '#00000066', borderWidth: 1, borderColor: '#ffffff1a', paddingHorizontal: 10, paddingVertical: 5, flexDirection: 'row', alignItems: 'center', gap: 6 },
  wideGlassBadge: { maxWidth: '66%', flex: 1 },
  glassText: { color: '#ffffffe6', fontSize: 11, lineHeight: 16.5, fontFamily: theme.entry.medium },
  narrative: { paddingHorizontal: 20, paddingTop: 26, paddingBottom: 16, gap: 7 },
  kickerRow: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 18 },
  kickerDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#c85a32' },
  kicker: { color: '#c85a32', fontFamily: theme.entry.medium, fontSize: 12, lineHeight: 16.5, letterSpacing: 0 },
  title: { fontFamily: 'SourceSerif4_700Bold', color: theme.entry.deep, fontSize: 28, lineHeight: 34 },
  summary: { color: '#4a5550', fontSize: 14, lineHeight: 22 },
  attribution: { marginTop: 5, paddingTop: 13, borderTopWidth: 1, borderTopColor: '#e4e7e1cc', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 1 },
  metaText: { color: theme.entry.muted, fontSize: 12, lineHeight: 18 },
  updated: { color: '#4a5550', fontFamily: theme.entry.regular, fontSize: 12, lineHeight: 18 },
  muted: { color: theme.entry.muted, fontSize: 12, lineHeight: 18 },
  tabs: { minHeight: 44, paddingHorizontal: 20, flexDirection: 'row', gap: 32, borderTopWidth: 1, borderBottomWidth: 1, borderColor: theme.entry.border, backgroundColor: '#f9faf6f2' },
  tabButton: { minHeight: 39, flexDirection: 'row', alignItems: 'center', gap: 7 },
  tabText: { color: theme.entry.muted, fontFamily: theme.entry.medium, fontSize: 12, lineHeight: 22.5 },
  selectedTabText: { color: theme.entry.deep, fontFamily: theme.entry.semibold },
  countPill: { minWidth: 18, height: 17, borderRadius: 999, paddingHorizontal: 6, alignItems: 'center', justifyContent: 'center', backgroundColor: '#f0f2eb' },
  selectedCountPill: { backgroundColor: '#1b43321a' },
  countText: { color: theme.entry.muted, fontFamily: theme.entry.medium, fontSize: 11, lineHeight: 14 },
  selectedCountText: { color: theme.entry.deep },
  tabIndicator: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 3, backgroundColor: theme.entry.forest, borderTopLeftRadius: 999, borderTopRightRadius: 999 },
  tabContent: { padding: 20, gap: 20 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  sectionLabel: { color: theme.entry.muted, fontFamily: theme.entry.bold, fontSize: 12, lineHeight: 18, letterSpacing: 0 },
  missionCard: { borderRadius: 16, overflow: 'hidden', backgroundColor: '#fff', borderWidth: 1, borderColor: '#e4e7e1', shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 2, elevation: 1 },
  cardImage: { height: 165, backgroundColor: '#f0f2eb' },
  locationBadge: { position: 'absolute', left: 12, top: 12, minHeight: 27, borderRadius: 999, backgroundColor: '#f9faf6e6', borderWidth: 1, borderColor: '#1b43321a', paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center', gap: 6 },
  locationText: { color: theme.entry.deep, fontFamily: theme.entry.semibold, fontSize: 11, lineHeight: 16.5 },
  season: { position: 'absolute', right: 12, top: 12, borderRadius: 6, backgroundColor: '#1b4332cc', paddingHorizontal: 8, paddingVertical: 3 },
  seasonText: { color: '#fff', fontFamily: theme.entry.medium, fontSize: 11, lineHeight: 16.5 },
  cardBody: { padding: 16, gap: 10 },
  cardTitleRow: { gap: 6 },
  sourcePill: { alignSelf: 'flex-start', borderRadius: 999, backgroundColor: '#d8f3e2', paddingHorizontal: 7, paddingVertical: 2 },
  mockPill: { backgroundColor: '#fff0cf' },
  sourceText: { color: theme.entry.forest, fontFamily: theme.entry.bold, fontSize: 10, lineHeight: 14 },
  mockText: { color: '#715015' },
  cardTitle: { color: '#1c2420', fontFamily: 'SourceSerif4_600SemiBold', fontSize: 19, lineHeight: 26.13 },
  cardCopy: { color: '#4a5550', fontFamily: theme.entry.regular, fontSize: 12, lineHeight: 21.13 },
  boldInline: { fontFamily: theme.entry.bold, color: '#4a5550', fontSize: 12, lineHeight: 21.13 },
  modeBox: { minHeight: 64, borderRadius: 12, backgroundColor: '#f0f2ebb3', borderWidth: 1, borderColor: '#e4e7e180', paddingHorizontal: 13, paddingVertical: 9, flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  modeTitle: { color: theme.entry.deep, fontFamily: theme.entry.semibold, fontSize: 12, lineHeight: 18 },
  modeText: { color: '#4a5550', fontSize: 12, lineHeight: 18 },
  actionRow: { borderTopWidth: 1, borderTopColor: '#e4e7e199', paddingTop: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  smallButton: { minHeight: 40, borderRadius: 12, paddingVertical: 8, paddingHorizontal: 16, backgroundColor: theme.entry.forest },
  smallButtonText: { fontSize: 13, lineHeight: 19.5, fontFamily: theme.entry.semibold },
  tourCard: { borderRadius: 16, overflow: 'hidden', backgroundColor: '#fff', borderWidth: 1, borderColor: '#e4e7e1', shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 2, elevation: 1 },
  tourImage: { height: 175, backgroundColor: '#f0f2eb', justifyContent: 'flex-start', alignItems: 'flex-start' },
  tourRibbon: { position: 'absolute', left: 12, right: 12, bottom: 12, alignSelf: 'flex-start', borderRadius: 8, backgroundColor: '#00000099', paddingHorizontal: 10, paddingVertical: 4, flexDirection: 'row', alignItems: 'center', gap: 6 },
  ribbonText: { color: '#fff', fontFamily: theme.entry.medium, fontSize: 12, lineHeight: 18 },
  highlights: { flexDirection: 'row', gap: 8, paddingVertical: 2 },
  highlight: { flex: 1, minHeight: 60, borderRadius: 12, padding: 10, backgroundColor: '#f0f2eb99', flexDirection: 'row', alignItems: 'center', gap: 8 },
  highlightText: { flex: 1, color: '#4a5550', fontSize: 12, lineHeight: 18 },
  priceRow: { borderTopWidth: 1, borderTopColor: '#e4e7e1cc', paddingTop: 13, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  priceCopy: { flex: 1, gap: 1 },
  eyebrow: { color: theme.entry.muted, fontSize: 11, lineHeight: 16.5, letterSpacing: 0 },
  priceLine: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  price: { color: theme.entry.deep, fontFamily: theme.entry.semibold, fontSize: 13, lineHeight: 19.5 },
  notice: { borderRadius: 12, backgroundColor: '#f0f2eb80', borderWidth: 1, borderColor: '#e4e7e1', padding: 17, flexDirection: 'row', gap: 12 },
  noticeCopy: { flex: 1, gap: 2 },
  noticeTitle: { color: theme.entry.deep, fontFamily: theme.entry.semibold, fontSize: 12, lineHeight: 19.5 },
  noticeText: { color: '#4a5550', fontSize: 12, lineHeight: 19.5 },
});
