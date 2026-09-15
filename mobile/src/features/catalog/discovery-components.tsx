import { useState, type PropsWithChildren } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { router } from 'expo-router';
import ArrowRight from 'lucide-react-native/icons/arrow-right';
import ImageOff from 'lucide-react-native/icons/image-off';
import { AppText, Button } from '../../components/ui';
import { SourceBadge } from '../../components/ui/catalog';
import { Icon } from '../../components/ui/icon';
import type { CollectionDto, CommunityDto, MissionDto } from '../../services/api/dto';
import { theme } from '../../theme/tokens';
import { discoveryContent } from '../community/content';
import { useTranslation } from '../../providers/preferences';

export function RemotePhoto({ uri, label, style, children }: PropsWithChildren<{ uri?: string; label: string; style: StyleProp<ViewStyle> }>) {
  return <PhotoContent key={uri ?? 'missing'} uri={uri} label={label} style={style}>{children}</PhotoContent>;
}

function PhotoContent({ uri, label, style, children }: PropsWithChildren<{ uri?: string; label: string; style: StyleProp<ViewStyle> }>) {
  const [failed, setFailed] = useState(false);
  const t = useTranslation();
  return <View style={[discoveryStyles.photo, style]}>
    {uri && !failed ? <Image source={{ uri }} accessibilityLabel={label} style={StyleSheet.absoluteFill} resizeMode="cover" onError={() => setFailed(true)} />
      : <View accessible accessibilityLabel={`${t('Photo unavailable', 'Chưa có ảnh')}: ${label}`} style={discoveryStyles.placeholder}><Icon icon={ImageOff} size={24} /><AppText style={discoveryStyles.meta}>{t('Photo unavailable', 'Chưa có ảnh')}</AppText></View>}
    {children}
  </View>;
}

export function DiscoveryHeading({ title, count, onViewAll, compact = false }: { title: string; count?: string; onViewAll?: () => void; compact?: boolean }) {
  return <View style={discoveryStyles.headingRow}>
    <AppText accessibilityRole="header" style={discoveryStyles.heading}>{title}</AppText>
    {count && <AppText style={discoveryStyles.count}>{count}</AppText>}
    {onViewAll && <Pressable accessibilityRole="button" accessibilityLabel={`View all ${title.toLowerCase()}`} onPress={onViewAll} hitSlop={compact ? { top: 5, bottom: 5 } : undefined} style={[discoveryStyles.viewAll, compact && discoveryStyles.compactViewAll]}><AppText style={[discoveryStyles.viewAllText, compact && discoveryStyles.compactViewAllText]}>View all</AppText></Pressable>}
  </View>;
}

export function DiscoveryRail({ children }: PropsWithChildren) {
  return <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={discoveryStyles.rail}>{children}</ScrollView>;
}

export function JourneyPreview({ collection, missionCount, compact = false }: { collection: CollectionDto; missionCount?: number; compact?: boolean }) {
  const image = discoveryContent.collectionImage(collection.slug);
  const t = useTranslation();
  return <View style={discoveryStyles.journey}>
    <RemotePhoto uri={image} label={collection.name} style={discoveryStyles.journeyImage} />
    <View style={discoveryStyles.journeyBody}>
      {image && <SourceBadge source="mock" label={t('Sample photo', 'Ảnh minh họa')} />}
      <AppText numberOfLines={2} style={discoveryStyles.journeyTitle}>{collection.name}</AppText>
      <AppText numberOfLines={2} style={discoveryStyles.journeyCopy}>{collection.description ?? t('Discover the missions in this collection.', 'Khám phá các nhiệm vụ trong bộ sưu tập.')}</AppText>
      {missionCount !== undefined && <AppText style={discoveryStyles.countText}>{missionCount} {t(missionCount === 1 ? 'Mission' : 'Missions', 'nhiệm vụ')}</AppText>}
      <Button title={t('View Itinerary', 'Xem lịch trình')} size={compact ? 'compact' : 'default'} secondary onPress={() => router.push({ pathname: '/collections/[id]', params: { id: collection.id } })} style={[discoveryStyles.itinerary, compact && discoveryStyles.compactItinerary]} textStyle={[discoveryStyles.buttonText, compact && discoveryStyles.compactButtonText]} />
    </View>
  </View>;
}

export function DiscoveryMissionCard({ mission, featured = false }: { mission: MissionDto; featured?: boolean }) {
  const image = discoveryContent.missionImage(mission.slug);
  return <Pressable accessibilityRole="button" accessibilityLabel={`View mission: ${mission.title}`} onPress={() => router.push({ pathname: '/missions/[id]', params: { id: mission.id } })}
    style={({ pressed }) => [discoveryStyles.mission, featured && discoveryStyles.featuredMission, pressed && { opacity: 0.75 }]}>
    <RemotePhoto uri={image} label={mission.title} style={featured ? discoveryStyles.featuredMissionImage : discoveryStyles.missionImage} />
    <View style={discoveryStyles.missionBody}>
      <AppText style={[discoveryStyles.cardTitle, featured && discoveryStyles.featuredMissionTitle]}>{mission.title}</AppText>
      <AppText numberOfLines={3} style={[discoveryStyles.copy, featured && discoveryStyles.featuredMissionCopy]}>{mission.description ?? 'Explore this community mission.'}</AppText>
      {image && <SourceBadge source="mock" label="Sample photo" />}
    </View>
    {!featured && <Icon icon={ArrowRight} size={16} />}
  </Pressable>;
}

export function CommunityPreview({ community, missionCount, compact = false }: { community: CommunityDto; missionCount?: number; compact?: boolean }) {
  const content = discoveryContent.community(community.slug);
  return <Pressable accessibilityRole="button" accessibilityLabel={`View community: ${community.name}`} style={discoveryStyles.community} onPress={() => router.push({ pathname: '/communities/[id]', params: { id: community.id } })}>
    <RemotePhoto uri={content?.imageUrl} label={community.name} style={discoveryStyles.communityImage} />
    <View style={[discoveryStyles.communityBody, compact && discoveryStyles.compactCommunityBody]}>
      {content && <SourceBadge source="mock" label="Sample photo" />}
      <AppText style={compact ? discoveryStyles.journeyTitle : discoveryStyles.cardTitle}>{community.name}</AppText>
      {missionCount !== undefined && <AppText style={discoveryStyles.countText}>{missionCount} {missionCount === 1 ? 'mission' : 'missions'}</AppText>}
      <AppText numberOfLines={3} style={compact ? discoveryStyles.journeyCopy : discoveryStyles.copy}>{community.description}</AppText>
    </View>
  </Pressable>;
}

export const discoveryStyles = StyleSheet.create({
  section: { gap: 12 },
  headingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 },
  heading: { fontFamily: 'SourceSerif4_600SemiBold', color: theme.entry.deep, fontSize: 22, lineHeight: 28, flexShrink: 1 },
  count: { backgroundColor: '#c6ebd8', color: theme.entry.deep, fontSize: 12, lineHeight: 18, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  viewAll: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 4 },
  viewAllText: { fontFamily: theme.entry.semibold, color: theme.entry.forest, fontSize: 12, lineHeight: 18 },
  compactViewAll: { minHeight: 34 }, compactViewAllText: { fontSize: 12, lineHeight: 16, textTransform: 'uppercase' },
  rail: { gap: 16, alignItems: 'stretch', paddingBottom: 4 },
  photo: { backgroundColor: theme.entry.input, overflow: 'hidden', justifyContent: 'center' },
  placeholder: { alignItems: 'center', justifyContent: 'center', padding: 8, gap: 4 },
  meta: { fontSize: 11, lineHeight: 16, color: theme.entry.muted },
  journey: { width: 175, borderRadius: 8, overflow: 'hidden', backgroundColor: theme.entry.paper, borderWidth: 1, borderColor: theme.entry.input },
  journeyImage: { width: '100%', height: 112 },
  journeyBody: { padding: 10, gap: 8, flex: 1 },
  journeyTitle: { fontFamily: 'SourceSerif4_700Bold', fontSize: 13, lineHeight: 28, color: theme.entry.deep },
  journeyCopy: { fontFamily: theme.entry.regular, fontSize: 11, lineHeight: 20, color: theme.entry.text },
  cardTitle: { fontFamily: 'SourceSerif4_700Bold', fontSize: 14, lineHeight: 22, color: theme.entry.deep },
  copy: { fontFamily: theme.entry.regular, fontSize: 12, lineHeight: 20, color: theme.entry.text },
  countText: { fontFamily: theme.entry.semibold, fontSize: 12, lineHeight: 18, color: theme.entry.forest },
  itinerary: { marginTop: 'auto', paddingHorizontal: 8, paddingVertical: 10, backgroundColor: theme.entry.input, borderWidth: 0, borderRadius: 8 },
  buttonText: { fontFamily: theme.entry.semibold, fontSize: 12, lineHeight: 18 },
  compactItinerary: { paddingVertical: 14 }, compactButtonText: { lineHeight: 16, color: theme.entry.ink },
  mission: { borderWidth: 1, borderColor: theme.entry.border, backgroundColor: theme.entry.paper, borderRadius: 8, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 10 },
  missionImage: { width: 88, height: 100, borderRadius: 6 },
  missionBody: { flex: 1, minWidth: 0, gap: 6 },
  featuredMission: { padding: 13, gap: 16, borderColor: '#c1c8c280' }, featuredMissionImage: { width: 117, height: 117, borderRadius: 6 },
  featuredMissionTitle: { fontFamily: 'SourceSerif4_500Medium', fontSize: 16, lineHeight: 20 }, featuredMissionCopy: { fontSize: 11, lineHeight: 16 },
  community: { width: 178, borderRadius: 8, overflow: 'hidden', backgroundColor: theme.entry.paper }, communityImage: { width: '100%', height: 112 }, communityBody: { padding: 10, gap: 8 }, compactCommunityBody: { paddingVertical: 8, gap: 5 },
});
