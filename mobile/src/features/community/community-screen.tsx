import { useState } from 'react';
import { Alert, Linking, Pressable, ScrollView, Share, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { createURL } from 'expo-linking';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Bookmark from 'lucide-react-native/icons/bookmark';
import Share2 from 'lucide-react-native/icons/share-2';
import ChevronDown from 'lucide-react-native/icons/chevron-down';
import ChevronUp from 'lucide-react-native/icons/chevron-up';
import Compass from 'lucide-react-native/icons/compass';
import WifiOff from 'lucide-react-native/icons/wifi-off';
import RefreshCw from 'lucide-react-native/icons/refresh-cw';
import MapPin from 'lucide-react-native/icons/map-pin';
import UsersRound from 'lucide-react-native/icons/users-round';
import Sprout from 'lucide-react-native/icons/sprout';
import CalendarDays from 'lucide-react-native/icons/calendar-days';
import Bus from 'lucide-react-native/icons/bus';
import type { LucideIcon } from 'lucide-react-native';
import { AppText, Button, Feedback, Loading } from '../../components/ui';
import { Icon, IconButton } from '../../components/ui/icon';
import { SourceBadge } from '../../components/ui/catalog';
import { ConnectivityNotice, DataFreshness } from '../../components/ui/connectivity';
import { useRuntime } from '../../providers/session';
import { ApiError } from '../../services/api/errors';
import { theme } from '../../theme/tokens';
import { discoveryContentMode } from '../../config/discovery-content';
import { CommunityPreview, DiscoveryHeading, DiscoveryMissionCard, DiscoveryRail, JourneyPreview, RemotePhoto, discoveryStyles } from '../catalog/discovery-components';
import { findSpot } from '../catalog/mock-catalog';
import { discoveryAssets, discoveryContent, type CommunityContent } from './content';
import { communityMissions, publishedMissionCount, relatedCollections } from './model';
import { useDiscoveryCatalog } from './queries';

function exploreCommunities() {
  router.navigate({ pathname: '/discover', params: { tab: 'communities' } });
}

export function CommunityDetailScreen() {
  const params = useLocalSearchParams<{ id?: string }>();
  const id = typeof params.id === 'string' ? params.id : '';
  return <CommunityDetail key={id} id={id} />;
}

function CommunityDetail({ id }: { id: string }) {
  const { api } = useRuntime();
  const community = useQuery({ queryKey: ['public', 'communities', id], queryFn: ({ signal }) => api.community(id, signal), enabled: !!id });
  const catalog = useDiscoveryCatalog(!!community.data);
  const [expandedStory, setExpandedStory] = useState(false);
  const [allMissions, setAllMissions] = useState(false);
  const [sharing, setSharing] = useState(false);
  const data = community.data;
  const content = data ? discoveryContent.community(data.slug) : null;
  const missions = communityMissions(catalog.missions.data ?? [], id);
  const journeys = relatedCollections(catalog.publishedCollections, catalog.collectionLinks, missions);
  const relationsError = catalog.collections.isError || catalog.links.some(query => query.isError);
  const relationsPending = catalog.collections.isPending || catalog.missions.isPending || catalog.links.some(query => query.isPending);
  const otherCommunities = catalog.communities.data?.filter(item => item.id !== id && item.status === 'PUBLISHED') ?? [];
  const unavailable = !id || community.error instanceof ApiError && ['not-found', 'forbidden'].includes(community.error.kind);
  const share = async () => {
    if (!data || sharing) return;
    setSharing(true);
    try { await Share.share({ message: `${data.name}\n${createURL(`/communities/${encodeURIComponent(id)}`)}` }); }
    catch { Alert.alert('Unable to share', 'Please try again.'); }
    finally { setSharing(false); }
  };

  return <SafeAreaView style={styles.screen}>
    <View style={styles.frame}>
      <View style={styles.header}>
        <IconButton icon={ArrowLeft} label="Go back" onPress={() => router.canGoBack() ? router.back() : exploreCommunities()} />
        <AppText style={styles.headerTitle}>Community Detail</AppText>
        <IconButton icon={Share2} label="Share community" disabled={!data || sharing} onPress={() => { void share(); }} />
        <IconButton icon={Bookmark} label="Save community (unavailable)" disabled onPress={() => undefined} />
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <ConnectivityNotice />
        {unavailable ? <Feedback title="Community unavailable" message="This community could not be found or is no longer accessible." />
          : !data && (community.isError || community.fetchStatus === 'paused') ? <CommunityLoadError retry={() => { void community.refetch(); }} loading={community.isFetching} />
          : !data ? <Loading message="Loading community..." /> : <>
            {community.isError && <Feedback title="Unable to refresh community" message="Showing information loaded earlier in this session." retry={() => { void community.refetch(); }} />}
            <View style={styles.hero}>
              <RemotePhoto uri={content?.imageUrl} label={data.name} style={styles.heroPhoto}>
              <View style={styles.heroCopy}>
                <View style={styles.row}>{content && <AppText style={styles.heroRegion}>{content.region}</AppText>}{content && <SourceBadge source="mock" label="Sample photo and region" />}</View>
                <AppText accessibilityRole="header" style={styles.heroTitle}>{data.name}</AppText>
                {data.description && <AppText numberOfLines={3} style={styles.heroDescription}>{data.description}</AppText>}
              </View>
              </RemotePhoto>
            </View>
            {content && <View style={styles.metadata}>
              <SourceBadge source="mock" label="Sample cultural details" />
              <View style={styles.metadataRow}><Meta icon={UsersRound} label="Community" value={content.people} /><Meta icon={Sprout} label="Specialty" value={content.specialty} /></View>
            </View>}
            <View style={discoveryStyles.section}>
              <DiscoveryHeading title="The Story Here" />
              <AppText numberOfLines={expandedStory ? undefined : 3} style={styles.story}>{data.description ?? 'The community has not shared its story yet.'}</AppText>
              {!!data.description && <Pressable accessibilityRole="button" accessibilityState={{ expanded: expandedStory }} onPress={() => setExpandedStory(value => !value)} style={styles.readMore}>
                <AppText style={styles.readMoreText}>{expandedStory ? 'Read less' : 'Read more'}</AppText><Icon icon={expandedStory ? ChevronUp : ChevronDown} size={16} />
              </Pressable>}
            </View>
            <View style={discoveryStyles.section}>
              <DiscoveryHeading title="Discover with Local Host" count={catalog.missions.isSuccess ? `${missions.length} Missions` : undefined} />
              {catalog.missions.isPending ? <Loading message={catalog.missions.fetchStatus === 'paused' ? 'Waiting for connection...' : 'Loading missions...'} />
                : catalog.missions.isError ? <Feedback title="Unable to load missions" retry={() => { void catalog.missions.refetch(); }} />
                : missions.length === 0 ? <View style={styles.empty}>
                  <Icon icon={Compass} size={28} />
                  <AppText style={styles.emptyTitle}>No Open Missions at this Time</AppText>
                  <AppText style={styles.centerCopy}>There are no published missions in this community right now. You can still explore its story and other communities.</AppText>
                  <Button title="Explore Other Communities" secondary leading={<Icon icon={Compass} size={18} />} onPress={exploreCommunities} />
                </View> : <>
                  {(allMissions ? missions : missions.slice(0, 2)).map(mission => <DiscoveryMissionCard key={mission.id} mission={mission} />)}
                  {missions.length > 2 && <Button title={allMissions ? 'Show less' : 'See more'} secondary trailing={<Icon icon={allMissions ? ChevronUp : ChevronDown} size={16} />} onPress={() => setAllMissions(value => !value)} />}
                </>}
            </View>
            <View style={discoveryStyles.section}>
              <DiscoveryHeading title="Featured Journey" count={!relationsPending && !relationsError && catalog.missions.isSuccess ? `${journeys.length} Collections` : undefined} />
              {relationsError ? <Feedback title="Unable to load related journeys" retry={() => { void catalog.collections.refetch(); catalog.links.forEach(query => { void query.refetch(); }); }} />
                : catalog.missions.isError ? <AppText style={discoveryStyles.copy}>Related journeys will appear when missions can be loaded.</AppText>
                : relationsPending ? <Loading message="Loading journeys..." />
                : journeys.length ? <DiscoveryRail>{journeys.map(collection => <JourneyPreview key={collection.id} collection={collection} missionCount={publishedMissionCount(catalog.collectionLinks.get(collection.id) ?? [])} />)}</DiscoveryRail>
                : <AppText style={discoveryStyles.copy}>No related journeys have been published yet.</AppText>}
            </View>
            <View style={discoveryStyles.section}>
              <DiscoveryHeading title="Recommended Spots" />
              <AppText style={discoveryStyles.copy}>Places preserved by local hands</AppText>
              {content?.spotIds.length ? content.spotIds.map(spotId => <RecommendedSpot key={spotId} id={spotId} />) : <AppText style={discoveryStyles.copy}>No places have been shared yet.</AppText>}
            </View>
            <View style={discoveryStyles.section}>
              <DiscoveryHeading title="Before You Arrive" />
              {content ? <>
                <SourceBadge source="mock" label="Sample travel guidance and map" />
                <TravelAccordion icon={CalendarDays} title="Best Seasons to Visit" copy={content.seasons} />
                <TravelAccordion icon={Bus} title="Transport & Getting Here" copy={content.transport} />
                <CommunityMap content={content} />
              </> : <AppText style={discoveryStyles.copy}>Travel guidance has not been shared yet. Confirm arrival details with your host before travelling.</AppText>}
            </View>
            <View style={discoveryStyles.section}>
              <DiscoveryHeading title="Other Communities" />
              {catalog.communities.isError ? <Feedback title="Unable to load other communities" retry={() => { void catalog.communities.refetch(); }} />
                : catalog.communities.isPending ? <Loading /> : otherCommunities.length ? <DiscoveryRail>{otherCommunities.map(item => <CommunityPreview key={item.id} community={item} />)}</DiscoveryRail> : <AppText style={discoveryStyles.copy}>No other communities are available yet.</AppText>}
            </View>
            <DataFreshness updatedAt={community.dataUpdatedAt} fetching={community.isFetching} stale={community.isStale} />
          </>}
        {unavailable && <Button title="Back to Explore" secondary onPress={() => router.navigate('/explore')} />}
      </ScrollView>
    </View>
  </SafeAreaView>;
}

function CommunityLoadError({ retry, loading }: { retry: () => void; loading: boolean }) {
  return <>
    <RemotePhoto uri={discoveryContentMode === 'mock' ? discoveryAssets.offline : undefined} label="Misty highlands" style={styles.errorPhoto}>{discoveryContentMode === 'mock' && <View style={styles.errorPhotoLabel}><SourceBadge source="mock" label="Sample photo" /></View>}</RemotePhoto>
    <View style={styles.errorPanel}>
      <View style={styles.errorIcon}><Icon icon={WifiOff} size={36} color="#ad3439" /></View>
      <AppText accessibilityRole="header" style={styles.errorTitle}>Unable to Load Community Information</AppText>
      <AppText style={styles.centerCopy}>We could not retrieve this community. Check your connection and try again.</AppText>
      <Button title="Retry" loading={loading} leading={<Icon icon={RefreshCw} size={18} color="#fff" />} onPress={retry} />
      <Button title="Back to Explore" secondary leading={<Icon icon={Compass} size={18} />} onPress={() => router.navigate('/explore')} />
    </View>
  </>;
}

function Meta({ icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  return <View style={styles.meta}><Icon icon={icon} size={20} /><View style={styles.metaCopy}><AppText style={discoveryStyles.meta}>{label}</AppText><AppText style={discoveryStyles.copy}>{value}</AppText></View></View>;
}

function TravelAccordion({ title, copy, icon }: { title: string; copy: string; icon: LucideIcon }) {
  const [expanded, setExpanded] = useState(false);
  return <View style={styles.accordion}>
    <Pressable accessibilityRole="button" accessibilityState={{ expanded }} onPress={() => setExpanded(value => !value)} style={styles.accordionHeader}>
      <Icon icon={icon} size={18} /><AppText style={styles.accordionTitle}>{title}</AppText><Icon icon={expanded ? ChevronUp : ChevronDown} size={18} />
    </Pressable>
    {expanded && <AppText style={styles.accordionCopy}>{copy}</AppText>}
  </View>;
}

function RecommendedSpot({ id }: { id: string }) {
  const spot = findSpot(id);
  if (!spot) return null;
  return <View style={styles.spot}>
    <RemotePhoto uri={discoveryAssets.garden} label={spot.name} style={styles.spotImage} />
    <View style={styles.spotBody}><SourceBadge source="mock" label="Sample place" /><AppText style={discoveryStyles.cardTitle}>{spot.name}</AppText><AppText style={discoveryStyles.copy}>{spot.location}</AppText>
      <Button title="View Spot" secondary onPress={() => router.push({ pathname: '/spots/[id]', params: { id: spot.id } })} />
    </View>
  </View>;
}

const mapTiles = [
  { uri: 'https://www.figma.com/api/mcp/asset/47796c14-daf4-4e39-8bdd-8d53533da680.png', left: -50, top: -147 },
  { uri: 'https://www.figma.com/api/mcp/asset/29ce32a1-5760-4199-b029-04f3536c6157.png', left: 206, top: -147 },
  { uri: 'https://www.figma.com/api/mcp/asset/d168c6d6-be99-46e9-abb9-44f90a6c24bb.png', left: -50, top: 109 },
  { uri: 'https://www.figma.com/api/mcp/asset/6dc5bea6-2777-46bb-8cc4-d5f9ea7c538f.png', left: 206, top: 109 },
];

function CommunityMap({ content }: { content: CommunityContent }) {
  const [opening, setOpening] = useState(false);
  const openMap = async () => {
    if (opening) return;
    setOpening(true);
    try { await Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(content.mapSearch)}`); }
    catch { Alert.alert('Unable to open Maps', 'Please try again.'); }
    finally { setOpening(false); }
  };
  return <View style={styles.mapSection}>
    <Meta icon={MapPin} label="Community area" value={content.mapSearch} />
    <View style={styles.map} accessibilityLabel="Sample map of the community area">
      {mapTiles.map(tile => <RemotePhoto key={tile.uri} uri={tile.uri} label="Map tile" style={[styles.mapTile, { left: tile.left, top: tile.top }]} />)}
      <AppText style={styles.mapAttribution}>Google Maps | Sample map</AppText>
    </View>
    <Button title="Open in Maps" secondary loading={opening} leading={<Icon icon={MapPin} size={18} />} onPress={() => { void openMap(); }} />
    <AppText style={discoveryStyles.meta}>This is the community area, not an experience meeting point. Confirm arrival details with the host.</AppText>
  </View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.entry.background }, frame: { flex: 1, width: '100%', maxWidth: 560, alignSelf: 'center' },
  header: { minHeight: 56, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 4 }, headerTitle: { flex: 1, fontFamily: theme.entry.semibold, fontSize: 16, lineHeight: 22 },
  content: { padding: 20, paddingBottom: 40, gap: 24 },
  hero: { borderRadius: 8, overflow: 'hidden', backgroundColor: theme.entry.deep }, heroPhoto: { minHeight: 220, width: '100%', justifyContent: 'flex-end' },
  heroCopy: { marginTop: 120, backgroundColor: '#012d1de6', padding: 14, gap: 8 }, heroTitle: { fontFamily: 'SourceSerif4_700Bold', fontSize: 28, lineHeight: 34, color: '#fff' },
  heroDescription: { fontSize: 13, lineHeight: 20, color: '#fff' }, heroRegion: { color: '#fff', fontSize: 12, lineHeight: 18 }, row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  metadata: { paddingVertical: 12, gap: 10, backgroundColor: theme.entry.surface }, metadataRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1, minWidth: 135 }, metaCopy: { flex: 1, gap: 2 },
  story: { fontSize: 14, lineHeight: 26, color: theme.entry.text }, readMore: { flexDirection: 'row', minHeight: 44, alignItems: 'center', gap: 6 }, readMoreText: { fontSize: 13, lineHeight: 20, color: '#a7353a' },
  empty: { padding: 20, gap: 14, backgroundColor: theme.entry.surface, alignItems: 'stretch' }, emptyTitle: { fontFamily: theme.entry.semibold, fontSize: 17, lineHeight: 25, textAlign: 'center' }, centerCopy: { fontSize: 14, lineHeight: 23, textAlign: 'center', color: theme.entry.text },
  accordion: { backgroundColor: theme.entry.surface }, accordionHeader: { minHeight: 56, padding: 12, flexDirection: 'row', gap: 10, alignItems: 'center' }, accordionTitle: { flex: 1, fontSize: 14, lineHeight: 22 }, accordionCopy: { paddingHorizontal: 16, paddingBottom: 16, fontSize: 13, lineHeight: 22 },
  spot: { borderRadius: 8, overflow: 'hidden', backgroundColor: theme.entry.paper }, spotImage: { width: '100%', height: 160 }, spotBody: { padding: 12, gap: 10 },
  mapSection: { gap: 12 }, map: { height: 218, width: '100%', maxWidth: 372, alignSelf: 'center', overflow: 'hidden', backgroundColor: theme.entry.input }, mapTile: { position: 'absolute', width: 256, height: 256 }, mapAttribution: { position: 'absolute', right: 4, bottom: 4, backgroundColor: '#fff', padding: 3, fontSize: 10, lineHeight: 14 },
  errorPhoto: { width: '100%', height: 142, borderRadius: 8 }, errorPhotoLabel: { position: 'absolute', bottom: 12, left: 12 }, errorPanel: { backgroundColor: theme.entry.surface, padding: 20, gap: 20 },
  errorIcon: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#ffdad8', alignSelf: 'center', alignItems: 'center', justifyContent: 'center' }, errorTitle: { fontSize: 22, lineHeight: 30, fontFamily: theme.entry.semibold, textAlign: 'center' },
});
