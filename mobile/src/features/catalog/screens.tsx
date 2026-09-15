import { useState } from 'react';
import { Image, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useQueries, useQuery } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import Bell from 'lucide-react-native/icons/bell';
import ChevronDown from 'lucide-react-native/icons/chevron-down';
import Filter from 'lucide-react-native/icons/sliders-horizontal';
import MapPin from 'lucide-react-native/icons/map-pin';
import Search from 'lucide-react-native/icons/search';
import X from 'lucide-react-native/icons/x';
import { AppText, Feedback, Loading, styles as uiStyles } from '../../components/ui';
import { Icon, IconButton } from '../../components/ui/icon';
import { ConnectivityNotice, DataFreshness } from '../../components/ui/connectivity';
import { SourceBadge, StatusBadge } from '../../components/ui/catalog';
import { useRuntime } from '../../providers/session';
import { TravelerShell, unavailable } from '../traveler/components';
import { errorMessage } from '../../services/api/errors';
import { theme } from '../../theme/tokens';
import type { CollectionDto, CommunityDto, ExperienceDto, MissionDto } from '../../services/api/dto';
import { collectionVisualMeta, communityVisualMeta, featuredJourneyMeta, missionVisualMeta, visualAt, type CatalogVisualMeta, type CommunityVisualMeta } from './mock-catalog';
import { ExploreHomeScreen } from './explore-home-screen';
import { communityMissions, relatedCollections } from '../community/model';

type ExploreTab = 'home' | 'collections' | 'missions' | 'communities';
type ExploreRecord =
  | { kind: 'Collection'; id: string; title: string; description: string | null; status: string; visual: CatalogVisualMeta }
  | { kind: 'Mission'; id: string; title: string; description: string | null; status: string; visual: CatalogVisualMeta }
  | { kind: 'Community'; id: string; title: string; description: string | null; status: string; visual: CommunityVisualMeta }
  | { kind: 'Experience'; id: string; title: string; description: string | null; status: string; price: number; currency: string; visual: CatalogVisualMeta };

export function MissionListScreen() {
  return <ExploreHomeScreen />;
}

export function CatalogResultsRoute() {
  const params = useLocalSearchParams<{ tab?: string; q?: string; communityId?: string }>();
  const tab = params.tab === 'missions' || params.tab === 'communities' ? params.tab : 'collections';
  return <CatalogResultsScreen key={`${tab}-${params.q ?? ''}-${params.communityId ?? ''}`} initialTab={tab} initialSearch={typeof params.q === 'string' ? params.q : ''} communityId={typeof params.communityId === 'string' ? params.communityId : ''} />;
}

function CatalogResultsScreen({ initialTab, initialSearch, communityId }: { initialTab: ExploreTab; initialSearch: string; communityId: string }) {
  const { api } = useRuntime();
  const [search, setSearch] = useState(initialSearch);
  const [tab, setTab] = useState<ExploreTab>(initialTab);
  const missions = useQuery({ queryKey: ['public', 'missions'], queryFn: ({ signal }) => api.missions(signal) });
  const experiences = useQuery({ queryKey: ['public', 'experiences'], queryFn: ({ signal }) => api.experiences(undefined, signal) });
  const collections = useQuery({ queryKey: ['public', 'collections'], queryFn: ({ signal }) => api.collections(signal) });
  const communities = useQuery({ queryKey: ['public', 'communities'], queryFn: ({ signal }) => api.communities(signal) });
  const collectionItems = collections.data ?? [];
  const links = useQueries({ queries: collectionItems.map(item => ({ queryKey: ['public', 'collections', item.id, 'missions'], queryFn: ({ signal }: { signal: AbortSignal }) => api.collectionMissions(item.id, signal), enabled: !!communityId && tab === 'collections' })) });
  const scopedMissions = communityId ? communityMissions(missions.data ?? [], communityId) : missions.data ?? [];
  const scopedCollections = communityId ? relatedCollections(collectionItems, new Map(collectionItems.map((item, index) => [item.id, links[index].data ?? []])), scopedMissions) : collectionItems;
  const records = buildExploreRecords(scopedCollections, scopedMissions, experiences.data ?? [], communities.data ?? [], search);
  const relationQueries = communityId && tab === 'collections' ? links : [];
  const firstError = missions.error ?? experiences.error ?? collections.error ?? communities.error ?? relationQueries.find(query => query.isError)?.error;
  const isPending = missions.isPending || experiences.isPending || collections.isPending || communities.isPending || relationQueries.some(query => query.isPending);
  const refresh = () => { void missions.refetch(); void experiences.refetch(); void collections.refetch(); void communities.refetch(); relationQueries.forEach(query => { void query.refetch(); }); };

  return <TravelerShell active="explore">
    <View style={local.topBar}>
      <Pressable accessibilityRole="button" accessibilityLabel="Change location" onPress={() => unavailable('Location filters', 'Location selection is not implemented yet.')} style={local.locationButton}>
        <View style={local.pinBubble}><Icon icon={MapPin} size={16} color={theme.entry.deep} /></View>
        <View><AppText style={local.eyebrow}>LOCATION</AppText><View style={local.inline}><AppText style={local.location}>Quang Tri</AppText><Icon icon={ChevronDown} size={16} color={theme.entry.muted} /></View></View>
      </Pressable>
      <IconButton icon={Bell} label="Notifications" onPress={() => unavailable('Notifications', 'Notification center is not implemented yet.')} />
    </View>
    <View style={local.searchBox}>
      <Icon icon={Search} size={18} color={theme.entry.muted} />
      <TextInput accessibilityLabel="Search communities, missions, and experiences" value={search} onChangeText={setSearch} placeholder={tab === 'home' ? 'Coffee' : 'Search communities, villages, craft...'} placeholderTextColor={theme.entry.muted} style={local.searchInput} autoCorrect={false} />
      {search ? <IconButton icon={X} label="Clear search" onPress={() => setSearch('')} /> : <IconButton icon={Filter} label="Filters" onPress={() => unavailable('Filters', 'Advanced filters are not implemented yet.')} />}
    </View>
    <View style={local.quickChips}>{['Coffee', 'Nature', 'Culture', 'Food'].map(chip => <Pressable key={chip} accessibilityRole="button" onPress={() => setSearch(chip)} style={local.chip}><AppText style={local.chipText}>{chip}</AppText></Pressable>)}</View>
    <ExploreTabs active={tab} onChange={value => value === 'home' ? router.navigate('/explore') : setTab(value)} />
    <ConnectivityNotice />
    <DataFreshness updatedAt={Math.max(missions.dataUpdatedAt, experiences.dataUpdatedAt, collections.dataUpdatedAt, communities.dataUpdatedAt)} fetching={missions.isFetching || experiences.isFetching || collections.isFetching || communities.isFetching} stale={missions.isStale || experiences.isStale || collections.isStale || communities.isStale} />
    {firstError && <Feedback title="Unable to load the full catalog" message={errorMessage(firstError)} retry={refresh} />}
    {isPending && !firstError ? <Loading /> : <ExploreBody tab={tab} records={records} />}
  </TravelerShell>;
}

function buildExploreRecords(collections: CollectionDto[], missions: MissionDto[], experiences: ExperienceDto[], communities: CommunityDto[], search: string): ExploreRecord[] {
  const records: ExploreRecord[] = [
    ...collections.map((item, index) => ({ kind: 'Collection' as const, id: item.id, title: item.name, description: item.description, status: item.status, visual: visualAt(collectionVisualMeta, index) })),
    ...missions.map((item, index) => ({ kind: 'Mission' as const, id: item.id, title: item.title, description: item.description?.trim() || null, status: item.status, visual: visualAt(missionVisualMeta, index) })),
    ...experiences.map((item, index) => ({ kind: 'Experience' as const, id: item.id, title: item.title, description: item.description, status: item.status, price: item.price, currency: item.currency, visual: visualAt(featuredJourneyMeta, index) })),
    ...communities.map((item, index) => ({ kind: 'Community' as const, id: item.id, title: item.name, description: item.description, status: item.status, visual: visualAt(communityVisualMeta, index) })),
  ];
  const needle = search.trim().toLowerCase();
  return needle ? records.filter(item => `${item.kind} ${item.title} ${item.description ?? ''} ${item.visual.category} ${item.visual.location}`.toLowerCase().includes(needle)) : records;
}

function ExploreBody({ tab, records }: { tab: ExploreTab; records: ExploreRecord[] }) {
  const kind = tab === 'collections' ? 'Collection' : tab === 'missions' ? 'Mission' : 'Community';
  const items = records.filter(item => item.kind === kind);
  return <View style={local.section}>
    <FilterStrip />
    <AppText style={local.count}>{items.length} AVAILABLE {kind.toUpperCase()}S</AppText>
    {items.length === 0 ? <Feedback title={`No ${tab} found`} message="Try another search term or refresh the catalog." /> : <View style={local.grid}>{items.map((item, index) => <ExploreGridCard key={`${item.kind}-${item.id}`} item={item} index={index} />)}</View>}
    <AppText style={local.footnote}>Every step honors the mountain soil and the hands that tend it.</AppText>
  </View>;
}

function ExploreTabs({ active, onChange }: { active: ExploreTab; onChange: (tab: ExploreTab) => void }) {
  return <View style={local.tabs}>{(['home', 'collections', 'missions', 'communities'] as const).map(tab => <Pressable key={tab} accessibilityRole="tab" accessibilityState={{ selected: active === tab }} onPress={() => onChange(tab)} style={local.tab}>
    <AppText style={[local.tabText, active === tab && local.tabActive]}>{tab === 'home' ? 'Explore' : titleCase(tab)}</AppText>
    {active === tab && <View style={local.tabLine} />}
  </Pressable>)}</View>;
}

function FilterStrip() {
  return <View style={local.filterStrip}>
    <Pressable accessibilityRole="button" onPress={() => unavailable('Filters', 'Advanced filters are not implemented yet.')} style={local.filterPill}><Icon icon={Filter} size={14} color={theme.entry.ink} /><AppText style={local.filterText}>Filters</AppText></Pressable>
    <View style={local.filterPill}><AppText style={local.filterText}>All</AppText><Icon icon={ChevronDown} size={14} color={theme.entry.muted} /></View>
    <View style={local.filterPill}><AppText style={local.filterText}>Region: Central Highlands</AppText></View>
  </View>;
}

function ExploreGridCard({ item, index }: { item: ExploreRecord; index: number }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={`View ${item.kind.toLowerCase()}`} onPress={() => openExploreRecord(item)} style={({ pressed }) => [local.gridCard, pressed && uiStyles.pressed]}>
    <Image source={item.visual.image} style={local.gridImage} resizeMode="cover" accessibilityLabel={item.title} />
    <View style={local.gridBody}>
      <View style={local.cardTop}><StatusBadge label={item.visual.category} /><SourceBadge source="mock" label="sample image" /></View>
      <AppText numberOfLines={2} style={local.gridTitle}>{item.title}</AppText>
      {item.description && <AppText numberOfLines={2} style={local.gridCopy}>{item.description}</AppText>}
      <AppText style={local.xp}>{gridMeta(item, index)}</AppText>
      {item.kind === 'Community' && item.visual.familyCount ? <AppText style={local.meta}>{item.visual.familyCount} Families</AppText> : null}
    </View>
  </Pressable>;
}

function gridMeta(item: ExploreRecord, index: number) {
  if (item.kind === 'Community') return `${item.visual.tourCount ?? 0} tours | ${item.visual.missionCount ?? 0} missions`;
  if (item.kind === 'Mission') return item.visual.ecoXp ? `+${item.visual.ecoXp} Eco XP` : item.visual.tag ?? 'Mission';
  return item.visual.tag ?? (index === 0 ? 'Featured' : item.status);
}

function openExploreRecord(item: ExploreRecord) {
  if (item.kind === 'Mission') router.push({ pathname: '/missions/[id]', params: { id: item.id } });
  else if (item.kind === 'Collection') router.push({ pathname: '/collections/[id]', params: { id: item.id } });
  else if (item.kind === 'Experience') router.push({ pathname: '/experiences/[id]', params: { id: item.id } });
  else router.push({ pathname: '/communities/[id]', params: { id: item.id } });
}

function titleCase(value: string) {
  return `${value.charAt(0).toUpperCase()}${value.slice(1)}`;
}

export { MissionDetailScreen } from '../missions/mission-detail-screen';

const local = StyleSheet.create({
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  locationButton: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 1 },
  pinBubble: { width: 32, height: 32, borderRadius: 16, backgroundColor: theme.entry.input, alignItems: 'center', justifyContent: 'center' },
  inline: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  eyebrow: { color: theme.entry.muted, fontFamily: theme.entry.semibold, fontSize: 11, lineHeight: 15, letterSpacing: 0.6 },
  location: { color: theme.entry.deep, fontFamily: theme.entry.medium, fontSize: 16, lineHeight: 24 },
  searchBox: { minHeight: 52, borderRadius: 12, backgroundColor: theme.entry.input, paddingLeft: 14, paddingRight: 4, flexDirection: 'row', alignItems: 'center', gap: 10 },
  searchInput: { flex: 1, color: theme.entry.ink, fontFamily: theme.entry.regular, fontSize: 14, minHeight: 52 },
  quickChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { minHeight: 36, borderRadius: 999, paddingHorizontal: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.entry.input },
  chipText: { color: theme.entry.ink, fontFamily: theme.entry.semibold, fontSize: 12, lineHeight: 16 },
  tabs: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, borderBottomWidth: 1, borderBottomColor: theme.entry.border },
  tab: { minHeight: 42, flex: 1, alignItems: 'center', justifyContent: 'center', gap: 6 },
  tabText: { color: theme.entry.text, fontSize: 13, lineHeight: 17, textAlign: 'center' },
  tabActive: { color: theme.entry.deep, fontFamily: theme.entry.semibold },
  tabLine: { height: 3, alignSelf: 'stretch', borderRadius: 999, backgroundColor: theme.entry.deep },
  section: { gap: 14 },
  actions: { gap: 10 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' },
  sectionTitle: { color: theme.entry.deep, fontFamily: 'SourceSerif4_700Bold', fontSize: 23, lineHeight: 30 },
  heroCard: { borderRadius: 12, backgroundColor: '#fff', overflow: 'hidden', boxShadow: '0px 1px 2px rgba(0,0,0,0.05)' },
  heroImage: { height: 168, width: '100%', backgroundColor: theme.entry.input },
  heroBody: { padding: 14, gap: 8 },
  cardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' },
  cardTitle: { color: theme.entry.deep, fontFamily: 'SourceSerif4_700Bold', fontSize: 21, lineHeight: 27 },
  copy: { color: theme.entry.text, fontSize: 14, lineHeight: 22 },
  meta: { color: theme.entry.muted, fontSize: 12, lineHeight: 18 },
  xp: { color: theme.entry.forest, fontFamily: theme.entry.semibold, fontSize: 12, lineHeight: 16, letterSpacing: 0.6 },
  compact: { minHeight: 112, borderRadius: 12, backgroundColor: '#fff', flexDirection: 'row', overflow: 'hidden', borderWidth: 1, borderColor: theme.entry.border },
  compactImage: { width: 104, backgroundColor: theme.entry.input },
  compactBody: { flex: 1, padding: 12, gap: 6 },
  compactTitle: { color: theme.entry.deep, fontFamily: theme.entry.semibold, fontSize: 15, lineHeight: 21 },
  tourCard: { backgroundColor: '#fff', gap: 12 },
  filterStrip: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  filterPill: { minHeight: 36, borderRadius: 999, paddingHorizontal: 12, backgroundColor: theme.entry.input, flexDirection: 'row', alignItems: 'center', gap: 6 },
  filterText: { color: theme.entry.ink, fontFamily: theme.entry.semibold, fontSize: 11, lineHeight: 16 },
  count: { color: theme.entry.muted, fontFamily: theme.entry.medium, fontSize: 11, lineHeight: 15, letterSpacing: 0.6 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  gridCard: { width: '48.5%', minWidth: 150, flexGrow: 1, borderRadius: 12, backgroundColor: '#fff', overflow: 'hidden', boxShadow: '0px 1px 2px rgba(0,0,0,0.05)' },
  gridImage: { height: 112, width: '100%', backgroundColor: theme.entry.input },
  gridBody: { padding: 10, gap: 7 },
  gridTitle: { color: theme.entry.deep, fontFamily: 'SourceSerif4_700Bold', fontSize: 14, lineHeight: 19 },
  gridCopy: { color: theme.entry.text, fontSize: 11, lineHeight: 16 },
  footnote: { color: theme.entry.muted, fontStyle: 'italic', fontSize: 14, lineHeight: 20, textAlign: 'center', paddingVertical: 12 },
  title: { fontFamily: 'SourceSerif4_700Bold', color: theme.entry.deep, fontSize: 30, lineHeight: 36 },
  note: { color: theme.entry.muted, fontSize: 12, lineHeight: 18 },
});
