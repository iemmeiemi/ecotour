import { Alert, StyleSheet, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import Bell from 'lucide-react-native/icons/bell';
import BookOpenCheck from 'lucide-react-native/icons/book-open-check';
import LogOut from 'lucide-react-native/icons/log-out';
import QrCode from 'lucide-react-native/icons/qr-code';
import Shield from 'lucide-react-native/icons/shield';
import UserRound from 'lucide-react-native/icons/user-round';
import { AppText, Button, Card, Feedback, Loading, Screen } from '../../components/ui';
import { Icon } from '../../components/ui/icon';
import { ConnectivityNotice, DataFreshness } from '../../components/ui/connectivity';
import { InfoRow, StatusBadge } from '../../components/ui/catalog';
import { useRuntime, useSession } from '../../providers/session';
import { meKey } from '../../providers/session-manager';
import { ApiError, errorMessage } from '../../services/api/errors';
import { afterLogout, openScanner } from '../../navigation/backstack';
import { theme } from '../../theme/tokens';

export function AccountScreen() {
  const { api } = useRuntime();
  const { session, status } = useSession();
  const query = useQuery({ queryKey: meKey, enabled: status === 'authenticated', queryFn: ({ signal }) => {
    const token = session.getToken();
    if (!token) throw new ApiError('unauthorized', 'Please log in.');
    return api.me(token, signal);
  } });
  function logout() {
    void session.logout();
    afterLogout();
  }
  return <Screen>
    <View style={styles.header}><Icon icon={UserRound} size={30} color={theme.entry.forest} /><AppText style={styles.title}>Profile & Settings</AppText></View>
    <ConnectivityNotice />
    {query.isPending && <Loading />}
    {query.isError && <Feedback title="Unable to refresh profile" message={errorMessage(query.error)} retry={() => { void query.refetch(); }} />}
    {status === 'authenticated' && query.data && <>
      <DataFreshness updatedAt={query.dataUpdatedAt} fetching={query.isFetching} stale={query.isStale} />
      <Card style={styles.identity}>
        <View style={styles.avatar}><AppText style={styles.initials}>{query.data.displayName.slice(0, 1).toUpperCase()}</AppText></View>
        <View style={styles.identityCopy}>
          <AppText style={styles.name}>{query.data.displayName}</AppText>
          <AppText style={styles.email}>{query.data.email}</AppText>
          <StatusBadge label={query.data.role} tone="success" />
        </View>
      </Card>
      <Card style={styles.card}>
        <InfoRow icon={Shield} label="Role permissions" value="Role switching displays granted roles only. It does not grant new permissions." />
        <InfoRow icon={Bell} label="Notifications" value="Booking and payment notification settings are awaiting backend preference contracts." />
      </Card>
      <View style={styles.actions}>
        <Button title="My bookings" onPress={() => router.push('/bookings')} leading={<Icon icon={BookOpenCheck} color="#fff" size={18} />} />
        {(query.data.role === 'HOST' || query.data.role === 'ADMIN') && <Button title="Host workspace" onPress={() => router.push('/host')} secondary leading={<Icon icon={Shield} color={theme.entry.forest} size={18} />} />}
        <Button title="Scan EcoTour QR" secondary onPress={() => openScanner(true)} leading={<Icon icon={QrCode} color={theme.entry.forest} size={18} />} />
        <Button title="Log out" secondary onPress={() => Alert.alert('Log out?', 'You can log back in at any time.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Log out', style: 'destructive', onPress: logout }])} leading={<Icon icon={LogOut} color={theme.entry.forest} size={18} />} />
      </View>
    </>}
  </Screen>;
}

const styles = StyleSheet.create({
  header: { gap: 10 },
  title: { fontFamily: 'SourceSerif4_700Bold', color: theme.entry.deep, fontSize: 30, lineHeight: 36 },
  identity: { backgroundColor: '#fff', flexDirection: 'row', alignItems: 'center', gap: 14 },
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: theme.entry.forest, alignItems: 'center', justifyContent: 'center' },
  initials: { color: '#fff', fontFamily: 'SourceSerif4_700Bold', fontSize: 24, lineHeight: 30 },
  identityCopy: { flex: 1, gap: 4 },
  name: { color: theme.entry.ink, fontFamily: theme.entry.bold, fontSize: 18, lineHeight: 24 },
  email: { color: theme.entry.muted, fontSize: 13, lineHeight: 19 },
  card: { backgroundColor: '#fff', gap: 14 },
  actions: { gap: 10 },
});
