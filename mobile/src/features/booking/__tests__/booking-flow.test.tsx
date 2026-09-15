import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import * as SecureStore from 'expo-secure-store';
import { CheckoutScreen } from '../checkout-screen';
import { BookingConfirmationScreen } from '../confirmation-screen';
import { BookingDetailScreen } from '../booking-detail-screen';
import { BookingsScreen } from '../bookings-screen';
import { HostBookingScreen } from '../host-booking-screen';
import { sampleBookingAdapter, sampleContact, sampleExperienceId, sampleHostBookingId, validateContact } from '../sample-booking-adapter';
import { credentialAdapter, credentialState } from '../credential-adapter';
import { bookingFixture, experienceFixture, occurrenceFixture, userFixture } from '../../../fixtures/testing';
import { ApiError } from '../../../services/api/errors';
import { calendarLabel } from '../../../components/ui/calendar-model';
import { referenceMapFor, punCoffeeReference } from '../../../config/map-locations';
import { mapEmbedUrl, mapHtml } from '../../../components/ui/map-model';
import { UIManager } from 'react-native';
import { WebView } from 'react-native-webview';
import { LocationMap } from '../../../components/ui/location-map';

const mockStorage = new Map<string, string>();
let mockMode: 'mock' | 'none' = 'mock';
let mockStatus = 'authenticated';
let mockParams: Record<string, string> = {};
const mockPush = jest.fn();
const mockReplace = jest.fn();
const mockApi = { me: jest.fn(), booking: jest.fn(), bookings: jest.fn(), experience: jest.fn(), occurrence: jest.fn(), occurrences: jest.fn(), createBooking: jest.fn() };
jest.mock('../../../config/discovery-content', () => ({ get discoveryContentMode() { return mockMode; } }));
jest.mock('expo-secure-store', () => ({ getItemAsync: jest.fn((key: string) => Promise.resolve(mockStorage.get(key) ?? null)), setItemAsync: jest.fn((key: string, value: string) => { mockStorage.set(key, value); return Promise.resolve(); }) }));
jest.mock('expo-crypto', () => ({ randomUUID: () => '11111111-1111-4111-8111-111111111111' }));
jest.mock('react-native-webview', () => ({ WebView: jest.fn(() => null) }));
jest.mock('../../../providers/session', () => ({ useRuntime: () => ({ api: mockApi }), useSession: () => ({ status: mockStatus, session: { getToken: () => 'test-token' } }) }));
jest.mock('expo-router', () => ({ router: { push: (...args: unknown[]) => mockPush(...args), replace: (...args: unknown[]) => mockReplace(...args), canGoBack: () => false, back: jest.fn() }, useLocalSearchParams: () => mockParams }));
let cache: QueryClient;
beforeEach(() => {
  jest.useFakeTimers(); jest.setSystemTime(new Date('2026-09-16T00:00:00Z')); jest.clearAllMocks(); mockStorage.clear(); mockMode = 'mock'; mockStatus = 'authenticated';
  cache = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
  mockParams = { experienceId: sampleExperienceId, occurrenceId: 'sample-coffee-sep-22', quantity: '2' };
  mockApi.me.mockResolvedValue(userFixture); mockApi.booking.mockResolvedValue(bookingFixture); mockApi.bookings.mockResolvedValue([bookingFixture]); mockApi.experience.mockResolvedValue(experienceFixture); mockApi.occurrence.mockResolvedValue(occurrenceFixture); mockApi.occurrences.mockResolvedValue([occurrenceFixture]); mockApi.createBooking.mockResolvedValue(bookingFixture);
});
afterEach(() => { cleanup(); cache.clear(); act(() => jest.runOnlyPendingTimers()); jest.useRealTimers(); });
function show(element = <CheckoutScreen />) { return render(<QueryClientProvider client={cache}>{element}</QueryClientProvider>); }
async function readySample() { await waitFor(() => expect(screen.getByRole('button', { name: 'Confirm sample' }).props.accessibilityState.disabled).toBe(false)); }

test('sample checkout validates contact and acknowledgement without calling the real API', async () => {
  show(); await readySample();
  fireEvent.changeText(screen.getByLabelText('EMAIL ADDRESS'), 'invalid');
  fireEvent.changeText(screen.getByLabelText('PHONE NUMBER'), '123');
  fireEvent.press(screen.getByRole('button', { name: 'Confirm sample' }));
  expect(screen.getByText('Enter a valid email address.')).toBeTruthy();
  expect(screen.getByText('Enter a phone number with 8 to 15 digits.')).toBeTruthy();
  expect(mockReplace).not.toHaveBeenCalled();
  expect(SecureStore.setItemAsync).not.toHaveBeenCalled();
  expect(mockApi.createBooking).not.toHaveBeenCalled();
});

test('sample submission is single-flight and confirmation/detail reopen the same saved record', async () => {
  const view = show(); await readySample();
  fireEvent.press(screen.getByRole('checkbox', { name: 'Acknowledge sample booking' }));
  const confirm = screen.getByRole('button', { name: 'Confirm sample' });
  fireEvent.press(confirm); fireEvent.press(confirm);
  await waitFor(() => expect(mockReplace).toHaveBeenCalledTimes(1));
  const id = mockReplace.mock.calls[0][0].params.bookingId;
  const stored = await sampleBookingAdapter.booking(id);
  expect(stored.booking.totalAmount).toBe(700000); expect(stored.booking.quantity).toBe(2); expect(stored.contact).toEqual(sampleContact);
  expect(mockApi.createBooking).not.toHaveBeenCalled(); expect(mockApi.experience).not.toHaveBeenCalled(); expect(mockApi.me).not.toHaveBeenCalled();
  await act(async () => { mockParams = { bookingId: id }; view.rerender(<QueryClientProvider client={cache}><BookingConfirmationScreen /></QueryClientProvider>); });
  expect(await screen.findByText('Experience Confirmed')).toBeTruthy();
  fireEvent.press(screen.getByRole('button', { name: 'View booking detail' }));
  expect(mockReplace).toHaveBeenLastCalledWith({ pathname: '/bookings/[id]', params: { id } });
  await act(async () => { mockParams = { id }; view.rerender(<QueryClientProvider client={cache}><BookingDetailScreen /></QueryClientProvider>); });
  expect(await screen.findByText(sampleContact.email)).toBeTruthy();
  expect(screen.getByText('Sample booking · No payment or real reservation')).toBeTruthy();
});

test('changing dates in sample checkout preserves contact and guest quantity', async () => {
  show(); await readySample();
  fireEvent.changeText(screen.getByLabelText('PRIMARY GUEST FULL NAME'), 'Test Name');
  fireEvent.press(screen.getByRole('button', { name: 'Change date / guests' }));
  fireEvent.press(screen.getByRole('button', { name: calendarLabel('2026-09-23', 'en') }));
  fireEvent.press(screen.getByRole('button', { name: '08:00 - 10:00' }));
  fireEvent.press(screen.getByRole('button', { name: 'Done' }));
  await readySample();
  expect(screen.getByLabelText('PRIMARY GUEST FULL NAME').props.value).toBe('Test Name');
  expect(screen.getByText('2 participants')).toBeTruthy();
  expect(screen.getByText(/Wed, 23 Sept 2026/)).toBeTruthy();
});

test.each(['PENDING', 'CANCELLED', 'COMPLETED'] as const)('confirmation never turns backend %s into confirmed', async status => {
  mockParams = { bookingId: bookingFixture.id }; mockApi.booking.mockResolvedValue({ ...bookingFixture, status });
  show(<BookingConfirmationScreen />);
  const expected = status === 'PENDING' ? 'Booking Pending' : status === 'CANCELLED' ? 'Booking Cancelled' : 'Booking Completed';
  expect(await screen.findByText(expected)).toBeTruthy(); expect(screen.queryByText('Experience Confirmed')).toBeNull(); expect(mockApi.createBooking).not.toHaveBeenCalled();
});

test('real confirmation failure has no sample fallback or success graphic', async () => {
  mockParams = { bookingId: bookingFixture.id }; mockApi.booking.mockRejectedValue(new ApiError('network', 'offline'));
  show(<BookingConfirmationScreen />);
  expect(await screen.findByText('Unable to open booking')).toBeTruthy(); expect(screen.queryByText('Experience Confirmed')).toBeNull(); expect(screen.queryByText(/Sample booking/)).toBeNull();
});

test('foreign booking is not shown and My Bookings filters ownership', async () => {
  mockParams = { bookingId: 'foreign' }; mockApi.booking.mockResolvedValue({ ...bookingFixture, id: 'foreign', userId: 'other-user' });
  const view = show(<BookingConfirmationScreen />);
  expect(await screen.findByText('Unable to open booking')).toBeTruthy(); expect(screen.queryByText('Experience Confirmed')).toBeNull();
  mockApi.bookings.mockResolvedValue([bookingFixture, { ...bookingFixture, id: 'foreign', userId: 'other-user' }]);
  await act(async () => { view.rerender(<QueryClientProvider client={cache}><BookingsScreen /></QueryClientProvider>); });
  await screen.findByRole('button', { name: 'Open booking' }); expect(screen.getAllByRole('button', { name: 'Open booking' })).toHaveLength(1);
});

test('My Bookings exposes sample records separately and opens their unchanged IDs', async () => {
  const booking = await sampleBookingAdapter.create('sample-coffee-sep-22', 3, sampleContact);
  show(<BookingsScreen />); fireEvent.press(await screen.findByRole('button', { name: 'Open sample booking' }));
  expect(mockPush).toHaveBeenCalledWith({ pathname: '/bookings/[id]', params: { id: booking.id } });
});

test('opening a sample credential does not consume uses and revocation survives reopening', async () => {
  mockParams = { id: sampleHostBookingId }; const view = show(<HostBookingScreen />);
  fireEvent.press(await screen.findByRole('button', { name: 'Show verification code' }));
  expect(await screen.findByText('Not a scannable credential. No verification is recorded.')).toBeTruthy();
  fireEvent.press(screen.getByRole('button', { name: 'Close' }));
  expect((await credentialAdapter.get(sampleHostBookingId))!.credential.accepted).toBe(2);
  fireEvent.press(screen.getByRole('button', { name: 'Revoke credential' }));
  fireEvent.press(screen.getByRole('button', { name: 'Confirm revocation' }));
  await waitFor(() => expect(screen.getByRole('button', { name: 'Show verification code' }).props.accessibilityState.disabled).toBe(true));
  await act(async () => { view.rerender(<QueryClientProvider client={cache}><HostBookingScreen key="reopened" /></QueryClientProvider>); });
  await screen.findByText('Revoked');
  expect((await credentialAdapter.get(sampleHostBookingId))!.credential).toMatchObject({ accepted: 2, allowance: 5, status: 'REVOKED' });
  expect(mockApi.createBooking).not.toHaveBeenCalled();
});

test('expired credentials and exhausted allowances cannot show a code', async () => {
  const record = await credentialAdapter.get(sampleHostBookingId);
  expect(credentialState(record!.credential, Date.parse('2026-09-23T00:00:00Z'))).toMatchObject({ status: 'EXPIRED', canShow: false, remaining: 3 });
  expect(credentialState({ ...record!.credential, accepted: 5 })).toMatchObject({ status: 'EXHAUSTED', canShow: false });
  expect(() => credentialState({ ...record!.credential, accepted: 6 })).toThrow();
});

test('mock-off blocks sample checkout, stored confirmations and credential operations', async () => {
  mockMode = 'none'; show(); expect(screen.getByText('Sample bookings unavailable')).toBeTruthy();
  await expect(sampleBookingAdapter.create('sample-coffee-sep-22', 2, sampleContact)).rejects.toThrow();
  expect(await credentialAdapter.get(sampleHostBookingId)).toBeNull(); await expect(credentialAdapter.revoke(sampleHostBookingId)).rejects.toThrow();
  expect(mockApi.createBooking).not.toHaveBeenCalled();
});

test('sample form validation enforces all limits and sample storage errors never confirm', async () => {
  expect(validateContact(sampleContact)).toEqual({});
  expect(Object.keys(validateContact({ name: 'x', email: 'x', phone: 'abc', note: 'x'.repeat(501) }))).toHaveLength(4);
  (SecureStore.setItemAsync as jest.Mock).mockRejectedValueOnce(new Error('Storage full'));
  await expect(sampleBookingAdapter.create('sample-coffee-sep-22', 2, sampleContact)).rejects.toThrow('Storage full');
  expect(mockApi.createBooking).not.toHaveBeenCalled();
});

test('provided Google embed is scoped to a reference venue, not arbitrary meeting points', () => {
  expect(referenceMapFor('Elsewhere', true)).toBeNull(); expect(referenceMapFor('Huong Phung, Quang Tri, Vietnam', false)).toBeNull();
  expect(referenceMapFor('Huong Phung, Quang Tri, Vietnam', true)).toEqual(punCoffeeReference);
  const url = mapEmbedUrl(punCoffeeReference.query, 'en', undefined, punCoffeeReference.embedUrl)!;
  expect(new URL(url).searchParams.get('pb')).toContain('Pun Coffee'); expect(url).toContain('hl=en');
  expect(mapHtml(url)).toContain('width:100%;height:100%'); expect(mapHtml(url)).toContain('strict-origin-when-cross-origin');
});

test('a WebView-capable build loads the supplied iframe and offers retry after map failure', () => {
  const config = jest.spyOn(UIManager, 'getViewManagerConfig').mockReturnValue({ Commands: {} });
  try {
    show(<LocationMap query="Huong Phung, Quang Tri, Vietnam" label="Reference map" sample />);
    const component = WebView as unknown as jest.Mock;
    const props = component.mock.calls[0][0];
    expect(props.source.html).toContain('Pun+Coffee');
    expect(props.geolocationEnabled).toBe(false); expect(props.mixedContentMode).toBe('never');
    expect(screen.getByText('Reference venue: Pun Coffee, Khe Sanh')).toBeTruthy();
    act(() => props.onError());
    expect(screen.getByText('Embedded map unavailable.')).toBeTruthy();
    fireEvent.press(screen.getByRole('button', { name: 'Retry map' }));
    expect(component.mock.calls.length).toBeGreaterThan(1);
  } finally { config.mockRestore(); }
});
