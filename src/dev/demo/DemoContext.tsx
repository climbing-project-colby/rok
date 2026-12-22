import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

import type { Grade } from '@/components/ui';

import type { FocusAnswer } from './FocusCard';
import type { Units } from './format';
import type { Pause } from './streak';

// In-memory profile for the demo: what onboarding fills in and Profile shows. Never persisted,
// never logged (rule 7 applies to mock body data too, so habits form early).
// The climber drawing that stands for you (D37). Asked first in onboarding: man, woman or other;
// "other" then lets you pick either drawing. Only used to draw the climber, never for coaching.
export type Gender = 'man' | 'woman' | 'other';
export type Figure = 'man' | 'woman';

export type Limiter = 'grip' | 'reading' | 'feet' | 'nerves' | 'power' | 'unsure';

export type DemoProfile = {
  name: string; // profiles.display_name in the real app; no step asks for it yet
  email: string;
  gender: Gender | null;
  figure: Figure;
  birthYear: number | null;
  birthMonth: number | null;
  heightCm: number;
  wingspanCm: number | null; // null = skipped → treated as height (ape index 0)
  units: Units;
  experience: 'new' | '1-3y' | '3y+' | null; // null = not answered yet
  grade: Grade | null; // hardest recent send
  flashGrade: Grade | null; // usually done first try
  targetGrade: Grade | null; // the climber's own goal, never a prediction
  climbDays: number[]; // the days they climb, 0 = Monday (D22)
  daysPerWeek: 1 | 2 | 3 | 4 | null; // 4 = four or more; follows climbDays
  limiters: Limiter[]; // what usually stops them: pick any (Dec 2026, was one)
  // Archetype scenario answers (D26): question key → option value. See climb/archetype.ts.
  scenarios: Record<string, string>;
  gym: string | null;
  strengths: string[];
  weaknesses: string[];
  goals: string[];
  hand: 'left' | 'right' | 'unsure' | null;
  disclaimerAccepted: boolean;
  trainingOptIn: boolean;
  typeDone: boolean; // finished the climber-type part; until then no type is shown (D56)
};

// Sample climber (cm). Named constants: they're body data, not layout sizes.
const SAMPLE_HEIGHT_CM = 175;
const SAMPLE_WINGSPAN_CM = 180;

export const defaultProfile: DemoProfile = {
  name: 'Sam',
  email: '',
  gender: 'man',
  figure: 'man',
  birthYear: null,
  birthMonth: null,
  heightCm: SAMPLE_HEIGHT_CM,
  wingspanCm: SAMPLE_WINGSPAN_CM,
  // Feet and inches first (Dec 2026): most of the first climbers are in the US. Metric is one
  // tap away on every body question, and storage stays metric (rule 14).
  units: 'imperial',
  experience: '1-3y',
  grade: 'V4',
  flashGrade: 'V2',
  targetGrade: 'V6',
  climbDays: [1, 3, 5],
  daysPerWeek: 3,
  limiters: ['feet'],
  scenarios: { steep: 'try', stuck: 'feet', small: 'solid', high: 'nervous', start: 'read' },
  gym: 'Chalk Yard',
  strengths: ['Crimps'],
  weaknesses: ['Slab'],
  goals: ['Better technique'],
  hand: 'right',
  disclaimerAccepted: false,
  trainingOptIn: false,
  typeDone: true, // the sample climber has one
};

// The one thing to try, carried from a review to the camera.
export type ReviewFocus = { problem: string; cue: string };

type Ctx = {
  // A current yes to AI processing (D50). Off until asked; the real app stores it server-side.
  aiConsent: boolean;
  setAiConsent: (on: boolean) => void;
  // Onboarding questions answered this session, so leaving part way doesn't wipe them.
  answered: string[];
  markAnswered: (key: string) => void;
  // The answer to Home's "How did it go?" for the last focus.
  focusResult: FocusAnswer | null;
  setFocusResult: (answer: FocusAnswer | null) => void;
  // Streak pauses (D51).
  pauses: Pause[];
  setPauses: (pauses: Pause[]) => void;
  focus: ReviewFocus | null;
  setFocus: (focus: ReviewFocus | null) => void;
  // Answer to "What stopped you?" (D43): null = not asked yet for this clip. Never logged.
  stopped: string | null;
  setStopped: (answer: string | null) => void;
  profile: DemoProfile;
  update: (patch: Partial<DemoProfile>) => void;
  reset: () => void;
  age: number | null;
};

const DemoContext = createContext<Ctx | null>(null);

// Age from the 1st of the birth month (decision G2a). Enforced server-side in the real app.
export function ageOn(today: Date, year: number, month: number): number {
  let age = today.getFullYear() - year;
  if (today.getMonth() + 1 < month) age -= 1;
  return age;
}

export function DemoProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState(defaultProfile);
  const [focus, setFocus] = useState<ReviewFocus | null>(null);
  const [stopped, setStopped] = useState<string | null>(null);
  const [focusResult, setFocusResult] = useState<FocusAnswer | null>(null);
  const [pauses, setPauses] = useState<Pause[]>([]);
  const [answered, setAnswered] = useState<string[]>([]);
  const [aiConsent, setAiConsent] = useState(false);
  const markAnswered = useCallback(
    (key: string) => setAnswered((a) => (a.includes(key) ? a : [...a, key])),
    [],
  );
  // Stable identity, so screens can call it from an effect without re-running it each edit.
  const update = useCallback(
    (patch: Partial<DemoProfile>) => setProfile((p) => ({ ...p, ...patch })),
    [],
  );
  const value = useMemo<Ctx>(
    () => ({
      profile,
      update,
      aiConsent,
      setAiConsent,
      answered,
      markAnswered,
      focusResult,
      setFocusResult,
      pauses,
      setPauses,
      focus,
      setFocus,
      stopped,
      setStopped,
      reset: () => {
        setProfile(defaultProfile);
        setFocus(null);
        setStopped(null);
        setFocusResult(null);
        setPauses([]);
        setAnswered([]);
        setAiConsent(false);
      },
      age:
        profile.birthYear && profile.birthMonth
          ? ageOn(new Date(), profile.birthYear, profile.birthMonth)
          : null,
    }),
    [profile, update, aiConsent, answered, markAnswered, focus, stopped, focusResult, pauses],
  );
  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

// The drawing to use for "you". Works outside the demo provider too (falls back to the man).
export function useFigure(): Figure {
  return useContext(DemoContext)?.profile.figure ?? 'man';
}

export function useDemo() {
  const ctx = useContext(DemoContext);
  if (!ctx) throw new Error('useDemo must be used inside <DemoProvider>');
  return ctx;
}
