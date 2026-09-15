import { ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import Languages from 'lucide-react-native/icons/languages';
import MapPin from 'lucide-react-native/icons/map-pin';
import Sparkles from 'lucide-react-native/icons/sparkles';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText, Feedback } from '../../components/ui';
import { HeaderBar, HeroMedia, InfoRow, SourceBadge, StatusBadge } from '../../components/ui/catalog';
import { theme } from '../../theme/tokens';
import { buddyImageFor, findBuddy } from './mock-catalog';
import { useTranslation } from '../../providers/preferences';

export function BuddyProfileScreen() {
  const params = useLocalSearchParams<{ id?: string }>();
  const id = typeof params.id === 'string' ? params.id : '';
  const buddy = findBuddy(id);
  const t = useTranslation();
  return <SafeAreaView edges={['top']} style={styles.screen}>
    <HeaderBar title={buddy?.role === 'Host' ? t('Host Profile', 'Hồ sơ host') : t('Buddy Profile', 'Hồ sơ Buddy')} />
    <ScrollView contentContainerStyle={styles.content}>
      {!buddy && <Feedback title="Profile unavailable" message="This sample profile is not available in the mobile catalog adapter." />}
      {buddy && <>
        <HeroMedia source={buddyImageFor(buddy.id)} label={buddy.name} height={240}>
          <View style={styles.badges}><SourceBadge source={buddy.source} label="sample profile" /><StatusBadge label={buddy.role} tone="success" /></View>
        </HeroMedia>
        <View style={styles.section}>
          <AppText style={styles.title}>{buddy.name}</AppText>
          <InfoRow icon={MapPin} label="Base" value={`${buddy.location} · sample`} />
          <InfoRow icon={Languages} label="Languages" value={buddy.languages.join(', ')} />
          <AppText style={styles.copy}>{buddy.story}</AppText>
          <View style={styles.panel}><InfoRow icon={Sparkles} label="Specialties" value={buddy.specialties.join(' · ')} /></View>
          {buddy.role !== 'Host' && <AppText style={styles.note}>A Tour includes Buddy support. This profile does not create a separate Buddy booking.</AppText>}
        </View>
      </>}
    </ScrollView>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.entry.background },
  content: { paddingBottom: 32 },
  badges: { position: 'absolute', left: 16, right: 16, bottom: 16, flexDirection: 'row', justifyContent: 'space-between' },
  section: { padding: 20, gap: 14 },
  title: { fontFamily: 'SourceSerif4_700Bold', color: theme.entry.deep, fontSize: 30, lineHeight: 36 },
  copy: { color: theme.entry.text, fontSize: 14, lineHeight: 22 },
  panel: { borderRadius: 12, backgroundColor: '#fff', borderWidth: 1, borderColor: theme.entry.border, padding: 14 },
  note: { color: theme.entry.muted, fontSize: 12, lineHeight: 18 },
});
