import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { ExperienceDetailScreen } from '../experience-detail-screen';
import { HostOptionsScreen } from '../../missions/host-options-screen';
import { CheckoutScreen } from '../../booking/checkout-screen';
import { bookingFixture, experienceFixture, missionFixture, occurrenceFixture } from '../../../fixtures/testing';
import { ApiError } from '../../../services/api/errors';
import { PreferencesProvider } from '../../../providers/preferences';
import { Linking } from 'react-native';
import { LocationMap } from '../../../components/ui/location-map';
import { calendarLabel } from '../../../components/ui/calendar-model';
import * as sampleBookings from '../../booking/sample-booking-adapter';

const mockApi = { experience: jest.fn(), experiences: jest.fn(), mission: jest.fn(), occurrences: jest.fn(), occurrence: jest.fn(), createBooking: jest.fn() };
const mockPush = jest.fn();
const mockReplace = jest.fn();
let mockParams: Record<string, string>;
let mockStatus = 'authenticated';
let mockCanGoBack = true;
jest.mock('../../../providers/session', () => ({ useRuntime: () => ({ api: mockApi }), useSession: () => ({ status: mockStatus, session: { getToken: () => 'test-token' } }) }));
jest.mock('expo-router', () => ({ router: { push: (...args: unknown[]) => mockPush(...args), replace: (...args: unknown[]) => mockReplace(...args), canGoBack: () => mockCanGoBack, back: jest.fn() }, useLocalSearchParams: () => mockParams }));
let cache: QueryClient;
beforeEach(() => {
  jest.useFakeTimers(); jest.setSystemTime(new Date('2026-09-15T00:00:00Z')); jest.clearAllMocks();
  cache = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
  mockParams = { id: experienceFixture.id }; mockStatus = 'authenticated'; mockCanGoBack = true;
  mockApi.experience.mockResolvedValue(experienceFixture); mockApi.experiences.mockResolvedValue([experienceFixture]); mockApi.mission.mockResolvedValue(missionFixture);
  mockApi.occurrences.mockResolvedValue([occurrenceFixture]); mockApi.occurrence.mockResolvedValue(occurrenceFixture); mockApi.createBooking.mockResolvedValue(bookingFixture);
});
afterEach(() => { cleanup(); cache.clear(); act(() => jest.runOnlyPendingTimers()); jest.useRealTimers(); });
function show(element = <ExperienceDetailScreen />) { render(<QueryClientProvider client={cache}>{element}</QueryClientProvider>); }
async function selectSchedule() {
  fireEvent.press(await screen.findByRole('button', { name: calendarLabel('2026-10-01', 'en') }));
  fireEvent.press(await screen.findByRole('button', { name: /09:00 - 12:00/ }));
  await waitFor(() => expect(screen.getByRole('button', { name: 'Continue booking' }).props.accessibilityState.disabled).toBe(false));
}
test('selection refreshes and carries the exact schedule and quantity to checkout', async () => {
  show(); await selectSchedule();
  const before = mockApi.occurrence.mock.calls.length;
  fireEvent.press(screen.getByRole('button', { name: 'More guests' }));
  await waitFor(() => expect(mockApi.occurrence.mock.calls.length).toBeGreaterThan(before));
  await waitFor(() => expect(screen.getByRole('button', { name: 'Continue booking' }).props.accessibilityState.disabled).toBe(false));
  fireEvent.press(screen.getByRole('button', { name: 'Continue booking' }));
  await waitFor(() => expect(mockPush).toHaveBeenCalledWith({ pathname: '/checkout/[experienceId]', params: { experienceId: experienceFixture.id, occurrenceId: occurrenceFixture.id, quantity: '2' } }));
  expect(mockApi.createBooking).not.toHaveBeenCalled();
});
test('failed revalidation never becomes mock availability or navigates to checkout', async () => {
  show(); await selectSchedule(); mockApi.occurrence.mockRejectedValue(new ApiError('network', 'offline'));
  fireEvent.press(screen.getByRole('button', { name: 'Continue booking' }));
  expect(await screen.findByText('Unable to refresh selection')).toBeTruthy(); expect(mockPush).not.toHaveBeenCalled();
});
test('a price change needs a second explicit review before checkout', async () => {
  show(); await selectSchedule(); mockApi.experience.mockResolvedValue({ ...experienceFixture, price: 300000 });
  fireEvent.press(screen.getByRole('button', { name: 'Continue booking' }));
  expect(await screen.findByText('The price has changed. Review the updated total before continuing.')).toBeTruthy(); expect(mockPush).not.toHaveBeenCalled();
});
test('host options only show published experiences of this mission and do not book', async () => {
  mockParams = { id: missionFixture.id };
  mockApi.experiences.mockResolvedValue([experienceFixture, { ...experienceFixture, id: 'unrelated', title: 'Other mission', missionId: 'other' }, { ...experienceFixture, id: 'draft', title: 'Draft experience', status: 'DRAFT' }]);
  show(<HostOptionsScreen />);
  fireEvent.press(await screen.findByRole('button', { name: 'Select Host' }));
  expect(mockPush).toHaveBeenCalledWith({ pathname: '/experiences/[id]', params: { id: experienceFixture.id } });
  expect(screen.queryByText('Other mission')).toBeNull(); expect(screen.queryByText('Draft experience')).toBeNull(); expect(mockApi.createBooking).not.toHaveBeenCalled();
});
test('Vietnamese preference translates Experience controls and supplemental text', async () => {
  const store = { read: jest.fn().mockResolvedValue({ language: 'vi', currency: 'VND' }), write: jest.fn() };
  show(<PreferencesProvider store={store}><ExperienceDetailScreen /></PreferencesProvider>);
  expect(await screen.findByText('Chi tiết trải nghiệm')).toBeTruthy();
  expect(await screen.findByText('Lịch trải nghiệm & Suất diễn ra')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Tiếp tục đặt chỗ' })).toBeTruthy();
  expect(screen.queryByText('WHAT IS INCLUDED')).toBeNull();
});
test('checkout returns login to the unchanged selection', async () => {
  mockStatus = 'guest'; mockParams = { experienceId: experienceFixture.id, occurrenceId: occurrenceFixture.id, quantity: '2' };
  show(<CheckoutScreen />); fireEvent.press(await screen.findByRole('button', { name: 'Log in to continue' }));
  expect(mockReplace).toHaveBeenCalledWith({ pathname: '/login', params: { next: `/checkout/${experienceFixture.id}?occurrenceId=${occurrenceFixture.id}&quantity=2` } });
});
test('checkout does not silently replace a removed occurrence', async () => {
  mockParams = { experienceId: experienceFixture.id, occurrenceId: 'removed', quantity: '2' }; show(<CheckoutScreen />);
  expect(await screen.findByText('Your selected schedule is no longer available')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Confirm booking' }).props.accessibilityState.disabled).toBe(true);
});
test('booking timeout is unresolved and cannot trigger another request', async () => {
  mockParams = { experienceId: experienceFixture.id, occurrenceId: occurrenceFixture.id, quantity: '2' };
  mockApi.createBooking.mockRejectedValue(new ApiError('timeout', 'Timed out')); show(<CheckoutScreen />);
  await waitFor(() => expect(screen.getByRole('button', { name: 'Confirm booking' }).props.accessibilityState.disabled).toBe(false));
  const confirm = screen.getByRole('button', { name: 'Confirm booking' }); fireEvent.press(confirm); fireEvent.press(confirm);
  expect(await screen.findByText('Booking status needs checking')).toBeTruthy(); expect(mockApi.createBooking).toHaveBeenCalledTimes(1);
  fireEvent.press(screen.getByRole('button', { name: 'Confirm booking' })); expect(mockApi.createBooking).toHaveBeenCalledTimes(1);
});

test('a failed experience image preserves selection and checkout availability', async () => {
  show(); await selectSchedule();
  fireEvent(screen.getByLabelText(experienceFixture.title), 'error', { nativeEvent: { error: 'Image expired' } });
  expect(screen.getByLabelText(`Photo unavailable: ${experienceFixture.title}`)).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Continue booking' }).props.accessibilityState.disabled).toBe(false);
  expect(mockApi.createBooking).not.toHaveBeenCalled();
});

test('host options opened without history return to their mission', async () => {
  mockParams = { id: missionFixture.id }; mockCanGoBack = false;
  show(<HostOptionsScreen />);
  await screen.findByRole('button', { name: 'Select Host' });
  fireEvent.press(screen.getByRole('button', { name: 'Go back' }));
  expect(mockReplace).toHaveBeenCalledWith({ pathname: '/missions/[id]', params: { id: missionFixture.id } });
});

test('missing map location does not invent a meeting point or enable navigation', () => {
  show(<LocationMap label="Meeting point" />);
  expect(screen.getByText('Location not provided.')).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Open in Google Maps' })).toBeNull();
});

test('failed external map launch is recoverable and sample area stays explicit', async () => {
  const open = jest.spyOn(Linking, 'openURL').mockRejectedValueOnce(new Error('Unavailable')).mockResolvedValue(undefined);
  try {
    show(<LocationMap label="Region" query="Huong Phung, Quang Tri, Vietnam" sample />);
    expect(screen.getByText('Sample area, not a confirmed meeting point.')).toBeTruthy();
    fireEvent.press(screen.getByRole('button', { name: 'Open in Google Maps' }));
    expect(await screen.findByText('Unable to open Google Maps. Please try again.')).toBeTruthy();
    fireEvent.press(screen.getByRole('button', { name: 'Open in Google Maps' }));
    await waitFor(() => expect(screen.queryByText('Unable to open Google Maps. Please try again.')).toBeNull());
    expect(open).toHaveBeenCalledTimes(2);
  } finally { open.mockRestore(); }
});

test('changing calendar day clears time, preserves guests and refreshes the new selection', async () => {
  const next = { ...occurrenceFixture, id: 'next-day', startsAt: '2026-10-02T02:00:00Z', endsAt: '2026-10-02T05:00:00Z' };
  mockApi.occurrences.mockResolvedValue([occurrenceFixture, next]);
  mockApi.occurrence.mockImplementation((id: string) => Promise.resolve(id === next.id ? next : occurrenceFixture));
  show(); await selectSchedule();
  fireEvent.press(screen.getByRole('button', { name: 'More guests' }));
  await waitFor(() => expect(screen.getByRole('button', { name: 'Continue booking' }).props.accessibilityState.disabled).toBe(false));
  fireEvent.press(screen.getByRole('button', { name: calendarLabel('2026-10-02', 'en') }));
  expect(screen.getByRole('button', { name: 'Continue booking' }).props.accessibilityState.disabled).toBe(true);
  expect(screen.getByText('2 guest(s)')).toBeTruthy();
  expect(screen.getByRole('button', { name: /09:00 - 12:00/ }).props.accessibilityState.selected).toBe(false);
  fireEvent.press(screen.getByRole('button', { name: /09:00 - 12:00/ }));
  await waitFor(() => expect(screen.getByRole('button', { name: 'Continue booking' }).props.accessibilityState.disabled).toBe(false));
  fireEvent.press(screen.getByRole('button', { name: 'Continue booking' }));
  await waitFor(() => expect(mockPush).toHaveBeenCalledWith({ pathname: '/checkout/[experienceId]', params: { experienceId: experienceFixture.id, occurrenceId: next.id, quantity: '2' } }));
});

test('calendar never enables full or cancelled schedules and requires a date before a time', async () => {
  mockApi.occurrences.mockResolvedValue([occurrenceFixture,
    { ...occurrenceFixture, id: 'full', startsAt: '2026-10-02T02:00:00Z', endsAt: '2026-10-02T05:00:00Z', status: 'FULL' },
    { ...occurrenceFixture, id: 'cancelled', startsAt: '2026-10-03T02:00:00Z', endsAt: '2026-10-03T05:00:00Z', status: 'CANCELLED' }]);
  show();
  await screen.findByRole('button', { name: calendarLabel('2026-10-01', 'en') });
  expect(screen.queryByRole('button', { name: /09:00 - 12:00/ })).toBeNull();
  for (const day of ['2026-10-02', '2026-10-03', '2026-10-04']) {
    expect(screen.getByRole('button', { name: calendarLabel(day, 'en') }).props.accessibilityState.disabled).toBe(true);
  }
  expect(mockApi.occurrence).not.toHaveBeenCalled();
});

test('past API schedules leave the month visible without inventing bookable dates', async () => {
  mockApi.occurrences.mockResolvedValue([{ ...occurrenceFixture, startsAt: '2026-09-05T01:00:00Z', endsAt: '2026-09-05T03:00:00Z' }]);
  show();
  expect(await screen.findByText('No upcoming schedules')).toBeTruthy();
  expect(screen.getByText('September 2026')).toBeTruthy();
  expect(screen.getByRole('button', { name: calendarLabel('2026-09-15', 'en') }).props.accessibilityState.disabled).toBe(true);
  expect(screen.getByRole('button', { name: 'Continue booking' }).props.accessibilityState.disabled).toBe(false);
  expect(screen.getByText('Sample checkout available')).toBeTruthy();
  expect(mockApi.occurrence).not.toHaveBeenCalled();
});

test('Continue booking opens an explicit sample review before checkout and preserves guests', async () => {
  mockParams.quantity = '2';
  mockApi.occurrences.mockResolvedValue([]); show();
  await screen.findByText('No upcoming schedules');
  fireEvent.press(screen.getByRole('button', { name: 'Continue booking' }));
  await waitFor(() => expect(screen.getByRole('button', { name: 'Open sample checkout' })).toBeEnabled());
  expect(screen.getByText('There are no upcoming real schedules. Continue with a sample date and price. No real reservation or payment will be made.')).toBeTruthy();
  expect(screen.getByText(/Sample total:.*700/)).toBeTruthy();
  expect(mockPush).not.toHaveBeenCalled();
  fireEvent.press(screen.getByRole('button', { name: 'Open sample checkout' }));
  expect(mockPush).toHaveBeenCalledTimes(1);
  expect(mockPush).toHaveBeenCalledWith({ pathname: '/checkout/[experienceId]', params: { experienceId: sampleBookings.sampleExperienceId, occurrenceId: 'sample-coffee-sep-22', quantity: '2' } });
  expect(mockApi.createBooking).not.toHaveBeenCalled();
  expect(mockApi.occurrence).not.toHaveBeenCalled();
});

test('closing the sample review keeps the Experience selection and does not navigate', async () => {
  mockParams.quantity = '2';
  mockApi.occurrences.mockResolvedValue([]); show();
  await screen.findByText('No upcoming schedules');
  fireEvent.press(screen.getByRole('button', { name: 'Continue booking' }));
  await waitFor(() => expect(screen.getByRole('button', { name: 'Open sample checkout' })).toBeEnabled());
  fireEvent.press(screen.getByRole('button', { name: 'Close' }));
  expect(screen.queryByRole('button', { name: 'Open sample checkout' })).toBeNull();
  expect(screen.getByText('2 guest(s)')).toBeTruthy(); expect(mockPush).not.toHaveBeenCalled();
});

test.each(['network', 'unknown', 'disabled', 'draft'])('sample entry never replaces %s availability', async scenario => {
  const mode = jest.spyOn(sampleBookings, 'sampleBookingEnabled').mockReturnValue(scenario !== 'disabled');
  try {
    mockApi.occurrences.mockResolvedValue([]);
    if (scenario === 'network') mockApi.occurrences.mockRejectedValue(new ApiError('network', 'offline'));
    if (scenario === 'unknown') { mockParams.id = 'other-experience'; mockApi.experience.mockResolvedValue({ ...experienceFixture, id: 'other-experience' }); }
    if (scenario === 'draft') mockApi.experience.mockResolvedValue({ ...experienceFixture, status: 'DRAFT' });
    show(); await screen.findByText(scenario === 'network' ? 'Unable to load schedules' : 'No upcoming schedules');
    expect(screen.getByRole('button', { name: 'Continue booking' })).toBeDisabled();
    expect(screen.queryByText('Sample checkout available')).toBeNull();
    expect(mockPush).not.toHaveBeenCalled();
  } finally { mode.mockRestore(); }
});

test.each(['capacity', 'expired', 'adapter-error'])('sample review cannot continue with %s and does not silently alter guests', async scenario => {
  mockApi.occurrences.mockResolvedValue([]);
  if (scenario === 'capacity') mockParams.quantity = '7';
  if (scenario === 'expired') jest.setSystemTime(new Date('2026-09-24T00:00:00Z'));
  const adapter = scenario === 'adapter-error' ? jest.spyOn(sampleBookings.sampleBookingAdapter, 'occurrences').mockRejectedValue(new Error('Unavailable')) : null;
  try {
    show(); await screen.findByText('No upcoming schedules');
    fireEvent.press(screen.getByRole('button', { name: 'Continue booking' }));
    await screen.findByText(scenario === 'adapter-error' ? 'Unable to load sample checkout' : 'Sample selection unavailable');
    expect(screen.getByRole('button', { name: 'Open sample checkout' })).toBeDisabled();
    expect(mockPush).not.toHaveBeenCalled(); expect(mockApi.createBooking).not.toHaveBeenCalled();
  } finally { adapter?.mockRestore(); }
});

test('a lower-capacity new date does not silently reduce the selected guest count', async () => {
  const next = { ...occurrenceFixture, id: 'small-group', capacity: 1, startsAt: '2026-10-02T02:00:00Z', endsAt: '2026-10-02T05:00:00Z' };
  mockApi.occurrences.mockResolvedValue([occurrenceFixture, next]);
  mockApi.occurrence.mockImplementation((id: string) => Promise.resolve(id === next.id ? next : occurrenceFixture));
  show(); await selectSchedule();
  fireEvent.press(screen.getByRole('button', { name: 'More guests' }));
  await waitFor(() => expect(screen.getByRole('button', { name: 'Continue booking' }).props.accessibilityState.disabled).toBe(false));
  fireEvent.press(screen.getByRole('button', { name: calendarLabel('2026-10-02', 'en') }));
  fireEvent.press(screen.getByRole('button', { name: /09:00 - 12:00/ }));
  expect(await screen.findByText('Selection unavailable')).toBeTruthy();
  expect(screen.getByText('2 guest(s)')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Continue booking' }).props.accessibilityState.disabled).toBe(true);
  fireEvent.press(screen.getByRole('button', { name: 'Fewer guests' }));
  await waitFor(() => expect(screen.getByRole('button', { name: 'Continue booking' }).props.accessibilityState.disabled).toBe(false));
  expect(mockApi.createBooking).not.toHaveBeenCalled();
});
