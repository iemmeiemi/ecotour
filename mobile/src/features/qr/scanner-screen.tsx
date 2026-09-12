import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Linking, StyleSheet } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { randomUUID } from 'expo-crypto';
import { useFocusEffect } from 'expo-router';
import { onlineManager, useMutation } from '@tanstack/react-query';
import { AppText, Button, Card, Feedback, Input, Screen } from '../../components/ui';
import { ConnectivityNotice } from '../../components/ui/connectivity';
import { useRuntime, useSession } from '../../providers/session';
import { ApiError, errorMessage } from '../../services/api/errors';
import { extractQrToken, scanSummary } from './model';

type Attempt = { token: string; idempotencyKey: string };
export function ScannerScreen() {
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
    if (!token) throw new ApiError('unauthorized', 'Vui lòng đăng nhập lại.');
    if (!onlineManager.isOnline()) throw new ApiError('network', 'Đang ngoại tuyến. Chưa gửi lượt quét.');
    return api.scan(token, body);
  } });
  function submit(raw: string) {
    if (locked.current) return;
    const token = extractQrToken(raw);
    if (!token) { setInputError('Không phải mã QR EcoTour hợp lệ.'); setStarted(false); return; }
    locked.current = true;
    setStarted(false);
    setInputError(undefined);
    const next = { token, idempotencyKey: randomUUID() };
    setAttempt(next);
    mutation.mutate(next);
  }
  function reset() { locked.current = false; setAttempt(undefined); setInput(''); setInputError(undefined); mutation.reset(); }
  async function openCamera() {
    setCameraError(undefined);
    try {
      const result = permission?.granted ? permission : await requestPermission();
      setStarted(result.granted);
    } catch { setCameraError('Không mở được quyền camera. Bạn có thể nhập mã bên dưới.'); }
  }
  const result = mutation.data ? scanSummary(mutation.data) : null;
  return <Screen><AppText variant="title">Quét QR EcoTour</AppText><AppText>Gửi mã để backend xác minh hoạt động với tài khoản đang đăng nhập.</AppText><ConnectivityNotice />
    {!attempt && <>
      <Button title="Mở camera" onPress={() => { void openCamera(); }} />
      {permission && !permission.granted && <Feedback title="Chưa có quyền camera" message="Bạn có thể cho phép camera hoặc nhập mã thủ công." />}
      {permission && !permission.granted && !permission.canAskAgain && <Button title="Mở cài đặt quyền camera" secondary onPress={() => { void Linking.openSettings().catch(() => setCameraError('Không mở được Cài đặt. Hãy cấp quyền camera trong cài đặt thiết bị.')); }} />}
      {started && focused && active && permission?.granted && !cameraError && <CameraView style={local.camera} facing="back" barcodeScannerSettings={{ barcodeTypes: ['qr'] }} onBarcodeScanned={({ data }) => submit(data)} onMountError={() => { setCameraError('Camera không khả dụng. Hãy thử lại hoặc nhập mã.'); setStarted(false); }} />}
      {cameraError && <Feedback title="Không mở được camera" message={cameraError} retry={() => { void openCamera(); }} />}
      <Input label="Mã QR hoặc liên kết EcoTour" value={input} onChangeText={setInput} autoCapitalize="none" autoCorrect={false} error={inputError} />
      <Button title="Kiểm tra mã" secondary onPress={() => submit(input)} />
    </>}
    {mutation.isPending && <Button title="Đang xác minh…" loading onPress={() => undefined} />}
    {mutation.isError && <Feedback title="Chưa nhận được xác nhận" message={`${errorMessage(mutation.error)} Không thể kết luận Mission đã hoàn thành.`} retry={attempt ? () => mutation.mutate(attempt) : undefined} />}
    {result && mutation.data && <Card><AppText variant="heading">{result.title}</AppText><AppText>{mutation.data.message}</AppText><AppText>{result.verification}</AppText><AppText>{result.completion}</AppText>{mutation.data.missions.map(mission => <AppText key={mission.id}>{mission.title}</AppText>)}</Card>}
    {attempt && !mutation.isPending && <Button title="Quét mã khác" secondary onPress={reset} />}
  </Screen>;
}
const local = StyleSheet.create({ camera: { height: 280, borderRadius: 16, overflow: 'hidden' } });
