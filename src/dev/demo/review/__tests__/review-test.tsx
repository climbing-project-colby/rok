import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { View } from 'react-native';

import { ToastProvider } from '@/components/ui';

import Results from '../../../../../app/_dev/demo/review/results';
import { moments } from '../../data';
import { DemoProvider, useDemo } from '../../DemoContext';
import { FocusChip } from '../FocusChip';

jest.mock('expo-router', () => ({ router: { push: jest.fn(), replace: jest.fn() } }));
jest.mock('@/lib/haptics', () => ({ haptics: { tap: jest.fn(), selection: jest.fn() } }));
// The page shell needs the onboarding finale and the mountains; only its contents matter here.
jest.mock('../../DemoScreen', () => {
  const { View } = jest.requireActual('react-native');
  return {
    DemoScreen: ({ children, footer }: { children: ReactNode; footer?: ReactNode }) => (
      <View>
        {children}
        {footer}
      </View>
    ),
  };
});

// What Capture does with the focus, without the camera around it.
function CameraFocus() {
  const { focus, setFocus } = useDemo();
  return focus ? <FocusChip focus={focus} onClear={() => setFocus(null)} /> : <View />;
}

const open = () =>
  render(
    <ToastProvider>
      <DemoProvider>
        <Results />
        <CameraFocus />
      </DemoProvider>
    </ToastProvider>,
  );

const press = (name: string | RegExp) => fireEvent.press(screen.getByRole('button', { name }));

describe('Review results', () => {
  it('asks what stopped you before any feedback, and it can be skipped', async () => {
    await open();
    expect(screen.queryByText('What went well')).toBeNull();
    await press('Skip');
    expect(screen.getByText('What went well')).toBeTruthy();
  });

  it('shows the answer and lets it be changed', async () => {
    await open();
    await press('Slipped');
    await press('You said: Slipped. Change');
    expect(screen.getByRole('button', { name: 'Skip' })).toBeTruthy();
  });

  it('shows one fix, with the other moments collapsed', async () => {
    await open();
    await press('Skip');
    expect(screen.getByText(moments[0].cue)).toBeTruthy();
    expect(screen.queryByText(moments[1].title)).toBeNull();
    await press('More from this climb');
    expect(screen.getByText(moments[1].title)).toBeTruthy();
    expect(screen.getByText(moments[2].title)).toBeTruthy();
  });

  it('carries the problem and focus to the camera', async () => {
    await open();
    await press('Skip');
    await press('Film the next go');
    expect(
      screen.getByLabelText(`Your focus for Yellow problem · V4: ${moments[0].cue}`),
    ).toBeTruthy();
    await press('Clear focus');
    expect(screen.queryByLabelText(/^Your focus/)).toBeNull();
  });

  it('labels the frame and both comparisons for a screen reader', async () => {
    await open();
    await press('Skip');
    expect(screen.getByLabelText('Video at 0:07, right foot highlighted')).toBeTruthy();
    await press(`Show me: ${moments[0].title}`);
    expect(screen.getByLabelText(/one position to try in blue/)).toBeTruthy();
    expect(screen.getByText('One to try')).toBeTruthy();
    await press(`Side by side: ${moments[0].title}`);
    expect(screen.getByLabelText('You at 0:07, right foot highlighted')).toBeTruthy();
  });

  it('asks one follow-up after a thumbs down', async () => {
    await open();
    await press('Skip');
    await fireEvent.press(screen.getByRole('radio', { name: 'This was wrong' }));
    await fireEvent.press(screen.getByRole('radio', { name: 'Wrong limb' }));
    expect(screen.getByText('Thanks. Noted.')).toBeTruthy();
  });

  it('keeps every cue to 12 words and never calls the ghost better', () => {
    for (const m of moments) {
      expect(m.cue.split(/\s+/).length).toBeLessThanOrEqual(12);
      expect(`${m.title} ${m.seen} ${m.cue}`).not.toMatch(/better|optimal|best|correct|—/i);
    }
  });
});
