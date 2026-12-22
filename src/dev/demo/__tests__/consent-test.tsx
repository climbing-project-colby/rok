import { fireEvent, render, screen } from '@testing-library/react-native';
import { useEffect, type ReactNode } from 'react';

import { ToastProvider } from '@/components/ui';

import AiConsent from '../../../../app/_dev/demo/ai-consent';
import { DemoProvider, useDemo } from '../DemoContext';

const mockBack = jest.fn();
jest.mock('expo-router', () => ({ router: { back: () => mockBack() } }));
// The page shell needs the router and the onboarding finale; only the screen matters here.
jest.mock('../DemoScreen', () => ({
  DemoScreen: ({ children, footer }: { children: ReactNode; footer: ReactNode }) => (
    <>
      {children}
      {footer}
    </>
  ),
}));

const seen = { current: false };
function Spy() {
  const { aiConsent } = useDemo();
  useEffect(() => {
    seen.current = aiConsent;
  }, [aiConsent]);
  return null;
}

const open = () =>
  render(
    <ToastProvider>
      <DemoProvider>
        <AiConsent />
        <Spy />
      </DemoProvider>
    </ToastProvider>,
  );

describe('AI consent screen', () => {
  it('names both companies and is off until you agree', async () => {
    await open();
    expect(screen.getAllByText(/Modal/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Anthropic/).length).toBeGreaterThan(0);
    expect(seen.current).toBe(false);
  });

  it('records a yes only for "I agree"', async () => {
    await open();
    await fireEvent.press(screen.getByRole('button', { name: 'Not now' }));
    expect(seen.current).toBe(false);
    await fireEvent.press(screen.getByRole('button', { name: 'I agree' }));
    expect(seen.current).toBe(true);
    expect(mockBack).toHaveBeenCalledTimes(2);
  });
});
