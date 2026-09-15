import { Alert, Linking } from 'react-native';
import { entryLinks } from '../../config/entry-links';
import { EntryLink } from '../../components/ui/entry';

export function PolicyLink({ kind, title }: { kind: keyof typeof entryLinks; title: string }) {
  async function open() {
    const url = entryLinks[kind];
    if (!url) { Alert.alert(title, kind === 'recovery' ? 'Password recovery is not available yet.' : 'This document is not available yet.'); return; }
    try { await Linking.openURL(url); }
    catch { Alert.alert(title, 'Unable to open this link. Please try again.'); }
  }
  return <EntryLink title={`${title}${entryLinks[kind] ? '' : ' (unavailable)'}`} onPress={() => { void open(); }} />;
}
