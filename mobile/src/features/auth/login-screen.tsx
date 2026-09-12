import { useState } from 'react';
import { router } from 'expo-router';
import { useMutation } from '@tanstack/react-query';
import { AppText, Button, Feedback, Input, Screen } from '../../components/ui';
import { ConnectivityNotice } from '../../components/ui/connectivity';
import { useSession } from '../../providers/session';
import { ApiError, errorMessage } from '../../services/api/errors';

export function LoginScreen() {
  const { session } = useSession();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const emailError = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ? 'Nhập địa chỉ email hợp lệ.' : undefined;
  const passwordError = !password ? 'Nhập mật khẩu.' : password.length > 72 ? 'Mật khẩu tối đa 72 ký tự.' : undefined;
  const mutation = useMutation({ mutationFn: () => session.login(email, password), onSuccess: success => {
    setPassword('');
    if (success) router.replace('/account');
  } });
  function submit() { setSubmitted(true); if (!emailError && !passwordError && !mutation.isPending) mutation.mutate(); }
  return <Screen><AppText variant="title">Chào mừng trở lại</AppText><AppText>Đăng nhập bằng tài khoản EcoTour của bạn.</AppText><ConnectivityNotice />
    <Input label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" autoComplete="email" textContentType="username" error={submitted ? emailError : undefined} editable={!mutation.isPending} />
    <Input label="Mật khẩu" value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" autoComplete="current-password" textContentType="password" error={submitted ? passwordError : undefined} editable={!mutation.isPending} returnKeyType="go" onSubmitEditing={submit} />
    {mutation.isError && <Feedback title="Chưa đăng nhập được" message={mutation.error instanceof ApiError && mutation.error.status === 401 ? 'Email hoặc mật khẩu không đúng.' : errorMessage(mutation.error)} />}
    <Button title="Đăng nhập" loading={mutation.isPending} onPress={submit} />
    <AppText variant="muted">Đăng nhập Google chưa khả dụng trong bản mobile này.</AppText>
  </Screen>;
}
