import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Linking, StyleSheet } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { randomUUID } from 'expo-crypto';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { onlineManager, useMutation } from '@tanstack/react-query';
import { AppText, Button, Card, Feedback, Input, Screen } from '../../components/ui';
import { ConnectivityNotice } from '../../components/ui/connectivity';
import { useRuntime, useSession } from '../../providers/session';
import { ApiError, errorMessage } from '../../services/api/errors';
import { extractQrToken, scanSummary } from './model';
import { usePreferences, useTranslation } from '../../providers/preferences';

type Attempt = { token: string; idempotencyKey: string; missionId?: string; bookingId?: string };
export function ScannerScreen() {
  const t = useTranslation(); const { language } = usePreferences();
  const params = useLocalSearchParams<{ missionId?: string; bookingId?: string }>();
  const { api } = useRuntime();
  const { session } = useSession();
  const [permission, requestPermission] = useCameraPermissions();
  const [started, setStarted] = useState(false);
  const [focused, setFocused] = useState(false);
  const [active, setActive] = useState(AppState.currentState === 'active');
  const [cameraError, setCameraError] = useState<string>();
  const [input, setInput] = useState('');
  const [inputError, setInputError] = useState<string>();
  const [attempt, setAttempt] = useState<Attempt>();
  const locked = useRef(false);
  useFocusEffect(useCallback(() => { setFocused(true); return () => setFocused(false); }, []));
  useEffect(() => { const subscription = AppState.addEventListener('change', state => setActive(state === 'active')); return () => subscription.remove(); }, []);
  const mutation = useMutation({ mutationKey: ['private', 'scan'], mutationFn: (body: Attempt) => {
    const token = session.getToken();
    if (!token) throw new ApiError('unauthorized', t('Please sign in again.', 'Vui lòng đăng nhập lại.'));
    if (!onlineManager.isOnline()) throw new ApiError('network', t('You are offline. The code has not been submitted.', 'Đang ngoại tuyến. Chưa gửi lượt quét.'));
    return api.scan(token, body);
  }, onSuccess: data => {
    if (data.result === 'SUCCESS' && data.verificationRecorded && data.verificationId && data.participationId) {
      router.push({ pathname: '/verification/[id]', params: { id: data.verificationId } });
    }
  } });
  function submit(raw: string) {
    if (locked.current) return;
    const token = extractQrToken(raw);
    if (!token) { setInputError(t('Not a valid EcoTour QR code.', 'Không phải mã QR EcoTour hợp lệ.')); setStarted(false); return; }
    locked.current = true;
    setStarted(false);
    setInputError(undefined);
    const next: Attempt = { token, idempotencyKey: randomUUID(), ...(typeof params.missionId === 'string' ? { missionId: params.missionId } : {}), ...(typeof params.bookingId === 'string' ? { bookingId: params.bookingId } : {}) };
    setAttempt(next);
    mutation.mutate(next);
  }
  function reset() { locked.current = false; setAttempt(undefined); setInput(''); setInputError(undefined); mutation.reset(); }
  async function openCamera() {
    setCameraError(undefined);
    try {
      const result = permission?.granted ? permission : await requestPermission();
      setStarted(result.granted);
    } catch { setCameraError(t('Camera access unavailable. Manual entry is still available.', 'Không mở được quyền camera. Bạn có thể nhập mã bên dưới.')); }
  }
  const result = mutation.data ? scanSummary(mutation.data, language) : null;
  return <Screen><AppText variant="title">{t('Mission verification', 'Xác minh Mission')}</AppText><ConnectivityNotice />
    {!attempt && <>
      <Button title={t('Open camera', 'Mở camera')} onPress={() => { void openCamera(); }} />
      {permission && !permission.granted && <Feedback title={t('Camera permission required', 'Chưa có quyền camera')} />}
      {permission && !permission.granted && !permission.canAskAgain && <Button title={t('Camera settings', 'Mở cài đặt quyền camera')} secondary onPress={() => { void Linking.openSettings().catch(() => setCameraError(t('Unable to open settings.', 'Không mở được Cài đặt.'))); }} />}
      {started && focused && active && permission?.granted && !cameraError && <CameraView style={local.camera} facing="back" barcodeScannerSettings={{ barcodeTypes: ['qr'] }} onBarcodeScanned={({ data }) => submit(data)} onMountError={() => { setCameraError(t('Camera unavailable. Try again or enter a code.', 'Camera không khả dụng. Hãy thử lại hoặc nhập mã.')); setStarted(false); }} />}
      {cameraError && <Feedback title={t('Unable to open camera', 'Không mở được camera')} message={cameraError} retry={() => { void openCamera(); }} />}
      <Input label={t('Station code or EcoTour link', 'Mã QR hoặc liên kết EcoTour')} value={input} onChangeText={setInput} autoCapitalize="none" autoCorrect={false} error={inputError} />
      <Button title={t('Verify code', 'Kiểm tra mã')} secondary onPress={() => submit(input)} />
    </>}
    {mutation.isPending && <Button title={t('Verifying...', 'Đang xác minh…')} loading onPress={() => undefined} />}
    {mutation.isError && <Feedback title={t('Verification not confirmed', 'Chưa nhận được xác nhận')} message={errorMessage(mutation.error)} retry={attempt ? () => mutation.mutate(attempt) : undefined} />}
    {result && mutation.data && <Card><AppText variant="heading">{result.title}</AppText><AppText>{mutation.data.message}</AppText><AppText>{result.verification}</AppText><AppText>{result.completion}</AppText>{mutation.data.missions.map(mission => <AppText key={mission.id}>{mission.title}</AppText>)}</Card>}
    {attempt && !mutation.isPending && <Button title={t('Scan another code', 'Quét mã khác')} secondary onPress={reset} />}
  </Screen>;
}
const local = StyleSheet.create({ camera: { height: 280, borderRadius: 16, overflow: 'hidden' } });
