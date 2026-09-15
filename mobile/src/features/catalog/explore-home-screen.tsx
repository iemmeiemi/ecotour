import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import Bell from 'lucide-react-native/icons/bell';
import MapPin from 'lucide-react-native/icons/map-pin';
import Search from 'lucide-react-native/icons/search';
import SlidersHorizontal from 'lucide-react-native/icons/sliders-horizontal';
import ChevronDown from 'lucide-react-native/icons/chevron-down';
import ArrowRight from 'lucide-react-native/icons/arrow-right';
import X from 'lucide-react-native/icons/x';
import Plus from 'lucide-react-native/icons/plus';
import { AppText, Button, Feedback, Loading } from '../../components/ui';
import { Icon, IconButton } from '../../components/ui/icon';
import { ConnectivityNotice } from '../../components/ui/connectivity';
import { theme } from '../../theme/tokens';
import { TravelerShell } from '../traveler/components';
import { useDiscoveryCatalog } from '../community/queries';
import { communityMissions, publishedMissionCount, relatedCollections } from '../community/model';
import { CommunityPreview, DiscoveryHeading, DiscoveryMissionCard, DiscoveryRail, JourneyPreview, discoveryStyles } from './discovery-components';

export function ExploreHomeScreen() {
  const catalog = useDiscoveryCatalog();
  const [search, setSearch] = useState('');
  const [locationOpen, setLocationOpen] = useState(false);
  const [communityId, setCommunityId] = useState<string | null>(null);
  const [moreInterests, setMoreInterests] = useState(false);
  const communities = catalog.communities.data?.filter(item => item.status === 'PUBLISHED') ?? [];
  const selectedCommunity = communities.find(item => item.id === communityId);
  const scopeMissions = communityId ? communityMissions(catalog.missions.data ?? [], communityId) : catalog.missions.data?.filter(item => item.status === 'PUBLISHED') ?? [];
  const scopeCollections = communityId ? relatedCollections(catalog.publishedCollections, catalog.collectionLinks, scopeMissions) : catalog.publishedCollections;
  const needle = search.trim().toLowerCase();
  const missions = scopeMissions.filter(item => `${item.title} ${item.description ?? ''}`.toLowerCase().includes(needle));
  const collections = scopeCollections.filter(item => `${item.name} ${item.description ?? ''}`.toLowerCase().includes(needle));
  const collectionError = catalog.collections.isError || !!communityId && (catalog.missions.isError || catalog.links.some(query => query.isError));
  const collectionPending = catalog.collections.isPending || !!communityId && (catalog.missions.isPending || catalog.links.some(query => query.isPending));
  const viewAll = (tab: 'collections' | 'missions' | 'communities') => router.push({ pathname: '/discover', params: { tab, q: tab === 'communities' ? '' : search, communityId: tab === 'communities' ? '' : communityId ?? '' } });

  return <TravelerShell active="explore" contentStyle={styles.content}>
    <View style={styles.topBar}>
      <Pressable accessibilityRole="button" accessibilityLabel="Choose community" onPress={() => setLocationOpen(true)} style={styles.location}>
        <View style={styles.pin}><Icon icon={MapPin} size={18} /></View>
        <View style={styles.locationCopy}><AppText style={styles.eyebrow}>COMMUNITY</AppText><View style={styles.locationValue}><AppText style={styles.locationName}>{selectedCommunity?.name ?? 'All communities'}</AppText><Icon icon={ChevronDown} size={12} /></View></View>
      </Pressable>
      <IconButton icon={Bell} label="Notifications (unavailable)" size={18} style={[styles.roundAction, styles.notification]} disabled onPress={() => undefined} />
    </View>
    <View style={styles.searchControls}><View style={styles.searchRow}>
      <View style={styles.searchBox}><Icon icon={Search} size={18} />
        <TextInput accessibilityLabel="Search journeys and missions" placeholder="Search journeys and missions" placeholderTextColor={theme.entry.muted} value={search} onChangeText={setSearch} returnKeyType="search" onSubmitEditing={() => viewAll('missions')} style={styles.searchInput} autoCorrect={false} />
        {!!search && <IconButton icon={X} label="Clear search" size={14} style={styles.clearAction} onPress={() => setSearch('')} />}
      </View>
      <IconButton icon={SlidersHorizontal} label="Filter by community" size={18} color="#fff" style={[styles.roundAction, styles.filterAction]} onPress={() => setLocationOpen(true)} />
    </View>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.interests}>
      {(moreInterests ? ['Coffee', 'Nature', 'Culture', 'Food', 'Craft', 'Walking'] : ['Coffee', 'Nature', 'Culture']).map(interest => <Pressable key={interest} accessibilityRole="button" accessibilityState={{ selected: search === interest }} hitSlop={{ top: 5, bottom: 5 }} onPress={() => setSearch(search === interest ? '' : interest)} style={[styles.chip, search === interest && styles.chipSelected]}>
        <AppText style={[styles.chipText, search === interest && styles.chipSelectedText]}>{interest}</AppText>
      </Pressable>)}
      <Pressable accessibilityRole="button" accessibilityLabel={moreInterests ? 'Fewer interests' : 'More interests'} hitSlop={{ top: 5, bottom: 5 }} onPress={() => setMoreInterests(value => !value)} style={[styles.chip, styles.moreChip]}><Icon icon={moreInterests ? X : Plus} size={14} /></Pressable>
    </ScrollView></View>
    {selectedCommunity && <View style={styles.communityLink}><Button title="View community" size="compact" secondary leading={<Icon icon={MapPin} size={16} />} onPress={() => router.push({ pathname: '/communities/[id]', params: { id: selectedCommunity.id } })} /></View>}
    <ConnectivityNotice />
    <View style={discoveryStyles.section}>
      <DiscoveryHeading title="Featured Journeys" compact onViewAll={() => viewAll('collections')} />
      {collectionError ? <Feedback title="Unable to load journeys" retrySize="compact" retry={() => { void catalog.collections.refetch(); void catalog.missions.refetch(); catalog.links.forEach(query => { void query.refetch(); }); }} />
        : collectionPending ? <Loading /> : collections.length ? <DiscoveryRail>{collections.slice(0, 6).map(collection => <JourneyPreview key={collection.id} compact collection={collection} missionCount={catalog.collectionLinks.has(collection.id) ? publishedMissionCount(catalog.collectionLinks.get(collection.id)!) : undefined} />)}</DiscoveryRail>
        : <Feedback title="No journeys found" message="Try another search or community." />}
    </View>
    <View style={discoveryStyles.section}>
      <DiscoveryHeading title="Missions to try" compact onViewAll={() => viewAll('missions')} />
      {catalog.missions.isError ? <Feedback title="Unable to load missions" retrySize="compact" retry={() => { void catalog.missions.refetch(); }} />
        : catalog.missions.isPending ? <Loading /> : missions.length ? missions.slice(0, 2).map(mission => <DiscoveryMissionCard key={mission.id} featured mission={mission} />)
        : <Feedback title="No missions found" message="Try another search or community." />}
    </View>
    <View style={discoveryStyles.section}><DiscoveryHeading title="Tours you may love" /><AppText style={discoveryStyles.copy}>Tours are not available yet.</AppText></View>
    <View style={discoveryStyles.section}>
      <DiscoveryHeading title="Communities" compact onViewAll={() => viewAll('communities')} />
      {catalog.communities.isError ? <Feedback title="Unable to load communities" retrySize="compact" retry={() => { void catalog.communities.refetch(); }} />
        : catalog.communities.isPending ? <Loading /> : communities.length ? <DiscoveryRail>{communities.map(community => <CommunityPreview key={community.id} compact community={community} missionCount={catalog.missions.isSuccess ? communityMissions(catalog.missions.data, community.id).length : undefined} />)}</DiscoveryRail>
        : <Feedback title="No communities available" />}
    </View>
    <Modal visible={locationOpen} animationType="slide" onRequestClose={() => setLocationOpen(false)}>
      <SafeAreaView style={styles.modal}>
        <View style={styles.modalHeader}><AppText style={discoveryStyles.heading}>Choose community</AppText><IconButton icon={X} label="Close community selector" style={styles.roundAction} size={18} onPress={() => setLocationOpen(false)} /></View>
        <ScrollView contentContainerStyle={styles.modalContent}>
          <Button title="All communities" size="compact" secondary onPress={() => { setCommunityId(null); setLocationOpen(false); }} />
          <Button title="Explore communities" size="compact" secondary onPress={() => { setLocationOpen(false); viewAll('communities'); }} />
          {catalog.communities.isPending && <Loading />}
          {catalog.communities.isError && <Feedback title="Unable to load communities" retrySize="compact" retry={() => { void catalog.communities.refetch(); }} />}
          {catalog.communities.isSuccess && !communities.length && <Feedback title="No communities available" />}
          {communities.map(item => <Pressable key={item.id} accessibilityRole="button" accessibilityLabel={`Select community: ${item.name}`} accessibilityState={{ selected: item.id === communityId }} onPress={() => { setCommunityId(item.id); setLocationOpen(false); }} style={styles.communityOption}>
            <Icon icon={MapPin} size={20} /><AppText style={styles.optionName}>{item.name}</AppText><Icon icon={ArrowRight} size={18} />
          </Pressable>)}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  </TravelerShell>;
}

const styles = StyleSheet.create({
  content: { gap: 14, paddingTop: 24, paddingBottom: 144 },
  topBar: { flexDirection: 'row', alignItems: 'center', gap: 8 }, location: { flex: 1, minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 8 }, locationCopy: { flex: 1 },
  pin: { width: 32, height: 32, borderRadius: 16, backgroundColor: theme.entry.input, alignItems: 'center', justifyContent: 'center' },
  eyebrow: { fontFamily: theme.entry.semibold, fontSize: 12, lineHeight: 16, color: theme.entry.text }, locationName: { flexShrink: 1, fontFamily: theme.entry.medium, fontSize: 14, lineHeight: 24, color: theme.entry.deep }, locationValue: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  searchControls: { gap: 8 }, searchRow: { flexDirection: 'row', gap: 12, alignItems: 'center', paddingTop: 12, paddingBottom: 8 }, searchBox: { flex: 1, minHeight: 44, borderRadius: 22, paddingLeft: 16, paddingRight: 6, flexDirection: 'row', alignItems: 'center', backgroundColor: theme.entry.surface, gap: 8 },
  searchInput: { flex: 1, minWidth: 0, minHeight: 44, paddingVertical: 10, paddingHorizontal: 0, fontSize: 14, lineHeight: 20, color: theme.entry.ink, fontFamily: theme.entry.regular, includeFontPadding: false },
  roundAction: { minWidth: 44, minHeight: 44, width: 44, height: 44, borderRadius: 22 }, notification: { borderWidth: 1, borderColor: '#c1c8c280', backgroundColor: theme.entry.paper }, filterAction: { backgroundColor: theme.entry.deep }, clearAction: { minWidth: 34, minHeight: 44, width: 34, height: 44 },
  interests: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 5 }, chip: { minHeight: 34, paddingHorizontal: 17, paddingVertical: 8, justifyContent: 'center', borderRadius: 22, borderWidth: 1, borderColor: theme.entry.border }, moreChip: { minWidth: 44, paddingHorizontal: 14, alignItems: 'center' },
  chipSelected: { backgroundColor: theme.entry.forest, borderColor: theme.entry.forest }, chipText: { fontFamily: theme.entry.semibold, fontSize: 12, lineHeight: 16, color: theme.entry.text }, chipSelectedText: { color: '#fff' },
  communityLink: { alignItems: 'flex-start' }, modal: { flex: 1, backgroundColor: theme.entry.background }, modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 },
  modalContent: { padding: 20, gap: 12 }, communityOption: { minHeight: 44, flexDirection: 'row', gap: 12, paddingVertical: 10, alignItems: 'center', borderBottomWidth: 1, borderBottomColor: theme.entry.border }, optionName: { flex: 1, fontSize: 14, lineHeight: 20 },
});
