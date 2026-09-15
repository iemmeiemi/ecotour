import { ScrollView, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import MapPin from 'lucide-react-native/icons/map-pin';
import Route from 'lucide-react-native/icons/route';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText, Button, Feedback } from '../../components/ui';
import { HeaderBar, HeroMedia, InfoRow, SourceBadge } from '../../components/ui/catalog';
import { theme } from '../../theme/tokens';
import { findSpot } from './mock-catalog';

export function SpotDetailScreen() {
  const params = useLocalSearchParams<{ id?: string }>();
  const spot = findSpot(typeof params.id === 'string' ? params.id : '');
  return <SafeAreaView edges={['top']} style={styles.screen}>
    <HeaderBar title="Spot" />
    <ScrollView contentContainerStyle={styles.content}>
      {!spot && <Feedback title="Spot unavailable" message="This sample spot is not available in the mobile catalog adapter." />}
      {spot && <>
        <HeroMedia source={spot.image} label={spot.name}><View style={styles.badge}><SourceBadge source={spot.source} label="sample spot" /></View></HeroMedia>
        <View style={styles.section}>
          <AppText style={styles.title}>{spot.name}</AppText>
          <InfoRow icon={MapPin} label="Location" value={`${spot.location} · sample`} />
          <AppText style={styles.copy}>{spot.summary}</AppText>
          <View style={styles.panel}>
            <InfoRow icon={Route} label="Highlights" value={spot.highlights.join(' · ')} />
          </View>
          {spot.experienceIds.map(id => <Button key={id} title="View related experience" onPress={() => router.push({ pathname: '/experiences/[id]', params: { id } })} />)}
          <AppText style={styles.note}>Spot is a place. Booking actions target its Experiences, not the Spot itself.</AppText>
        </View>
      </>}
    </ScrollView>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.entry.background },
  content: { paddingBottom: 32 },
  badge: { position: 'absolute', left: 16, bottom: 16 },
  section: { padding: 20, gap: 14 },
  title: { fontFamily: 'SourceSerif4_700Bold', color: theme.entry.deep, fontSize: 30, lineHeight: 36 },
  copy: { color: theme.entry.text, fontSize: 14, lineHeight: 22 },
  panel: { borderRadius: 12, backgroundColor: '#fff', borderWidth: 1, borderColor: theme.entry.border, padding: 14 },
  note: { color: theme.entry.muted, fontSize: 12, lineHeight: 18 },
});
