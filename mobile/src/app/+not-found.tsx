import { router } from 'expo-router';
import { Button, Feedback, Screen } from '../components/ui';
export default function NotFound() {
  return <Screen><Feedback title="Không tìm thấy màn hình" /><Button title="Về khám phá" onPress={() => router.replace('/')} /></Screen>;
}
