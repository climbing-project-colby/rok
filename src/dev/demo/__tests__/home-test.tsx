import { fireEvent, render, screen } from '@testing-library/react-native';
import { router } from 'expo-router';

import { DemoProvider } from '../DemoContext';
import { FocusCard } from '../FocusCard';
import { StreakCard } from '../StreakCard';
import { TechniqueTrends } from '../TechniqueTrends';
import { weekOf } from '../week';

jest.mock('expo-router', () => ({ router: { push: jest.fn() } }));
jest.mock('@/lib/haptics', () => ({ haptics: { tap: jest.fn(), selection: jest.fn() } }));

const press = (name: string) => fireEvent.press(screen.getByRole('button', { name }));

describe('Home focus card', () => {
  it('takes a cue to the camera, then asks how it went', async () => {
    await render(
      <DemoProvider>
        <FocusCard />
      </DemoProvider>,
    );
    expect(screen.queryByText('How did it go?')).toBeNull();
    await press('Film this');
    expect(router.push).toHaveBeenCalledWith('/_dev/demo/capture?mode=video');
    expect(screen.getByText('How did it go?')).toBeTruthy();
    await press("Didn't try");
    expect(screen.getByText("It'll be here when you're ready.")).toBeTruthy();
    expect(screen.queryByText('How did it go?')).toBeNull();
  });
});

describe('Streak card', () => {
  const today = new Date(2026, 10, 27);
  const week = weekOf(today, [{ date: today, climbs: 2 }]);

  it('shows a safe streak below the weekly goal', async () => {
    await render(
      <StreakCard
        streak={{ status: 'safe', weeks: 6, totalWeeks: 6, restWeeks: 2, pausedUntil: null }}
        week={week}
        goal={3}
        onPause={jest.fn()}
        onResume={jest.fn()}
      />,
    );
    expect(screen.getByLabelText('6-week streak. This week counts.')).toBeTruthy();
    expect(screen.getByLabelText('Weekly goal: 1 of 3')).toBeTruthy();
  });
});

describe('Technique list', () => {
  it('reads bands and facts, never a score', async () => {
    await render(<TechniqueTrends />);
    expect(screen.getByLabelText(/^Decisions: Not measured yet\./)).toBeTruthy();
    expect(screen.queryByLabelText(/out of 100/)).toBeNull();
  });
});
