import { router } from 'expo-router';

export const routes = {
  journal: '/',
  explore: '/explore',
  profile: '/account',
  login: '/login',
  register: '/register',
  onboarding: '/onboarding',
  scan: '/scan',
} as const;

export function openJournal() {
  router.navigate(routes.journal);
}

export function openExplore() {
  router.navigate(routes.explore);
}

export function openProfile(authenticated: boolean) {
  router.navigate(authenticated ? routes.profile : routes.login);
}

export function openScanner(authenticated: boolean) {
  router.push(authenticated ? routes.scan : routes.login);
}

export function openLogin(next?: string) {
  router.replace(next ? { pathname: routes.login, params: { next } } : routes.login);
}

export function openRegister(next?: string) {
  router.replace(next ? { pathname: routes.register, params: { next } } : routes.register);
}

export function backFromAuth() {
  if (router.canGoBack()) router.back();
  else router.replace(routes.journal);
}

export function afterLogin(next?: string) {
  router.replace(next || routes.profile);
}

export function afterRegister() {
  router.replace(routes.onboarding);
}

export function finishOnboarding() {
  router.replace(routes.profile);
}

export function afterLogout() {
  router.replace(routes.journal);
}
