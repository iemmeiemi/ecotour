import { fireEvent, render, screen } from '@testing-library/react-native';
import { MonthCalendar } from '../month-calendar';
import { calendarDate, calendarLabel, monthGrid, shiftMonth } from '../calendar-model';
import { scheduleDay } from '../../../features/catalog/schedule-model';

test('calendar aligns Monday first, includes leap days and rolls across years', () => {
  const weeks = monthGrid('2028-02');
  expect(weeks).toHaveLength(6);
  expect(weeks.every(week => week.length === 7)).toBe(true);
  expect(weeks[0][0].key).toBe('2028-01-31');
  expect(weeks.flat().filter(day => day.inMonth)).toHaveLength(29);
  expect(monthGrid('2027-02').flat().filter(day => day.inMonth)).toHaveLength(28);
  expect(shiftMonth('2026-12', 1)).toBe('2027-01');
  expect(shiftMonth('2027-01', -1)).toBe('2026-12');
  expect(() => calendarDate('2027-02-29')).toThrow('Invalid calendar date');
  expect(() => calendarDate('2027-2-01')).toThrow();
  expect(scheduleDay('2026-09-30T18:00:00Z')).toBe('2026-10-01');
});

test('month navigation preserves selection and enforces date availability and bounds', () => {
  const onChange = jest.fn();
  render(<MonthCalendar value="2026-12-20" availableDates={['2026-12-20', '2027-01-05']} minDate="2026-12-01" maxDate="2027-01-31" onChange={onChange} />);
  expect(screen.getByRole('button', { name: 'Previous month' }).props.accessibilityState.disabled).toBe(true);
  expect(screen.getByRole('button', { name: calendarLabel('2026-12-20', 'en') }).props.accessibilityState.selected).toBe(true);
  fireEvent.press(screen.getByRole('button', { name: calendarLabel('2026-12-21', 'en') }));
  expect(onChange).not.toHaveBeenCalled();
  fireEvent.press(screen.getByRole('button', { name: 'Next month' }));
  expect(screen.getByRole('button', { name: 'Next month' }).props.accessibilityState.disabled).toBe(true);
  fireEvent.press(screen.getByRole('button', { name: calendarLabel('2027-01-05', 'en') }));
  expect(onChange).toHaveBeenCalledWith('2027-01-05');
  fireEvent.press(screen.getByRole('button', { name: 'Previous month' }));
  expect(screen.getByRole('button', { name: calendarLabel('2026-12-20', 'en') }).props.accessibilityState.selected).toBe(true);
});

test('empty or refreshing calendars do not select dates', () => {
  const onChange = jest.fn();
  const props = { value: '', minDate: '2026-10-01', maxDate: '2026-10-31', onChange };
  const view = render(<MonthCalendar {...props} availableDates={[]} />);
  fireEvent.press(screen.getByRole('button', { name: calendarLabel('2026-10-01', 'en') }));
  view.rerender(<MonthCalendar {...props} availableDates={['2026-10-01']} disabled />);
  fireEvent.press(screen.getByRole('button', { name: calendarLabel('2026-10-01', 'en') }));
  expect(onChange).not.toHaveBeenCalled();
});
