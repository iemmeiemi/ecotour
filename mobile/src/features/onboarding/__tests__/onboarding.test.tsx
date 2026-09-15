import { fireEvent, render, screen } from '@testing-library/react-native';
import { OnboardingScreen } from '../onboarding-screen';
const mockReplace = jest.fn();
jest.mock('expo-router', () => ({ router: { replace: (...args: unknown[]) => mockReplace(...args) } }));
test('accessible pagination changes selection; Begin Journey enters the profile stack root', () => {
  render(<OnboardingScreen />);
  const second = screen.getByRole('button', { name: 'Slide 2 of 3: Experience True Culture' });
  fireEvent.press(second); expect(second.props.accessibilityState.selected).toBe(true);
  fireEvent.press(screen.getByRole('button', { name: 'Begin Journey' })); expect(mockReplace).toHaveBeenCalledWith('/account');
});
