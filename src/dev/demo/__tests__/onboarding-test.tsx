import { fireEvent, render, screen } from '@testing-library/react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, type ReactNode } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { ToastProvider } from '@/components/ui';

import Onboarding from '../../../../app/_dev/demo/onboarding';
import Profile from '../../../../app/_dev/demo/(tabs)/profile';
import { essentialSteps, typeSteps } from '../climb/questions';
import { DemoProvider, useDemo } from '../DemoContext';

jest.mock('expo-router', () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), canGoBack: () => true },
  useLocalSearchParams: jest.fn(),
}));
jest.mock('@/lib/haptics', () => ({
  haptics: new Proxy({}, { get: () => jest.fn() }),
}));
// The drawings and the fall into Home aren't what's being tested.
jest.mock('@/components/scenery/MountainBackdrop', () => ({ MountainBackdrop: () => null }));
jest.mock('../climb/ClimbWall', () => ({ ClimbWall: () => null }));
jest.mock('../climb/Finale', () => ({
  useFinale: () => ({ start: jest.fn(), cancel: jest.fn(), arrived: jest.fn() }),
}));
jest.mock('../DemoScreen', () => ({
  DemoScreen: ({ children }: { children: ReactNode }) => children,
  BackButton: () => null,
}));

// Reads the profile the screen is writing to.
const seen = {} as { current: ReturnType<typeof useDemo>['profile'] };
function Spy() {
  const { profile } = useDemo();
  useEffect(() => {
    Object.assign(seen, { current: profile });
  });
  return null;
}

const open = (params: Record<string, string>, extra?: ReactNode) => {
  jest.mocked(useLocalSearchParams).mockReturnValue(params);
  return render(
    <GestureHandlerRootView>
      <ToastProvider>
        <DemoProvider>
          <Onboarding />
          <Spy />
          {extra}
        </DemoProvider>
      </ToastProvider>
    </GestureHandlerRootView>,
  );
};
const press = (name: string) => fireEvent.press(screen.getByRole('button', { name }));
const at = (key: string) => String(essentialSteps.findIndex((s) => s.key === key));

describe('onboarding parts', () => {
  it('keeps Essentials to at most seven screens, and asks everything once', () => {
    expect(essentialSteps.length).toBeLessThanOrEqual(7);
    const keys = [...essentialSteps, ...typeSteps].map((s) => s.key);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it('finishes Essentials on a route or a video, with no climber type guessed', async () => {
    await open({ step: at('safety') });
    await press('I understand');
    await press('Continue');
    expect(seen.current.typeDone).toBe(false);
    expect(seen.current.scenarios).toEqual({});
    // The end page rises a tick later.
    expect(await screen.findByRole('button', { name: 'Find your climber type' })).toBeTruthy();
    await press('Film your first climb');
    expect(router.replace).toHaveBeenCalledWith('/_dev/demo/capture?mode=video');
  });

  it('lets wingspan be skipped', async () => {
    await open({ step: at('wingspan') });
    await press('Not sure, use my height');
    expect(seen.current.wingspanCm).toBeNull();
    expect(screen.getByRole('heading', { name: essentialSteps[3].title })).toBeTruthy();
  });

  it('gives a climber type only once the second part is finished', async () => {
    await open({ part: 'type', step: String(typeSteps.length) });
    await press('Show my report');
    expect(seen.current.typeDone).toBe(true);
    expect(await screen.findByText('Your climbing traits')).toBeTruthy();
  });

  it('opens Profile’s Edit at height', async () => {
    await open({ edit: 'body' });
    expect(screen.getByRole('heading', { name: 'How tall are you?' })).toBeTruthy();
  });

  it('shows no type on Profile to someone who skipped it', async () => {
    await open({ step: at('safety') }, <Profile />);
    expect(screen.queryByText('Your styles')).toBeNull();
    expect(screen.queryByText(/^The /)).toBeNull();
    expect(screen.getByRole('button', { name: 'Find your climber type' })).toBeTruthy();
  });
});
