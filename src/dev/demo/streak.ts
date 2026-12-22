// The weekly streak (D51). Pure functions that replay the whole session log, so a session logged
// late simply changes the answer. A week runs Monday to Sunday in local time, and one session
// keeps it. The weekly goal is separate and never read here.
import { formatDay } from './format';
import type { Session } from './week';

// Starting guesses to test with climbers, not findings.
export const REST_WEEKS_AT_START = 1;
export const ACTIVE_WEEKS_PER_REST_WEEK = 4;
export const MAX_REST_WEEKS = 2;
export const MAX_PAUSE_WEEKS = 12;

export type Pause = { from: Date; weeks: number }; // never asks why

export type Streak = {
  status:
    | 'new' // never logged
    | 'safe' // this week already counts
    | 'open' // still time, and nothing to repair
    | 'repair' // last week had no session and no rest week: climbing this week keeps it
    | 'paused'
    | 'ended';
  weeks: number; // active weeks in the current streak
  totalWeeks: number; // every active week ever; never resets
  restWeeks: number;
  pausedUntil: Date | null; // the Monday the pause is over
};

// Weeks since a fixed Monday. Built from the calendar date, not from hours, so a clock change
// can't move a day into the wrong week.
export function weekIndex(date: Date): number {
  const day = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000;
  return Math.floor((day + 3) / 7); // day 0 (1 Jan 1970) was a Thursday
}

const lengthOf = (p: Pause) => Math.min(Math.max(p.weeks, 0), MAX_PAUSE_WEEKS);
const covers = (p: Pause, week: number) => {
  const first = weekIndex(p.from);
  return week >= first && week < first + lengthOf(p);
};

export function streakOf(log: Session[], today: Date, pauses: Pause[] = []): Streak {
  const now = weekIndex(today);
  const active = new Set(log.map((s) => weekIndex(s.date)).filter((w) => w <= now));
  let weeks = 0;
  let restWeeks = REST_WEEKS_AT_START;
  let running = false;
  let toRepair = false; // one week with no session and nothing left to cover it

  for (let w = active.size ? Math.min(...active) : now + 1; w <= now; w++) {
    if (active.has(w)) {
      running = true;
      toRepair = false;
      weeks += 1;
      if (weeks % ACTIVE_WEEKS_PER_REST_WEEK === 0) {
        restWeeks = Math.min(restWeeks + 1, MAX_REST_WEEKS);
      }
    } else if (w === now || !running || pauses.some((p) => covers(p, w))) {
      continue; // this week isn't over, or there's nothing to protect
    } else if (toRepair) {
      running = false;
      toRepair = false;
      weeks = 0;
      restWeeks = REST_WEEKS_AT_START;
    } else if (restWeeks > 0) {
      restWeeks -= 1; // applied automatically
    } else {
      toRepair = true;
    }
  }

  const pause = pauses.find((p) => covers(p, now));
  let status: Streak['status'];
  if (!active.size) status = 'new';
  else if (!running) status = 'ended';
  else if (pause) status = 'paused';
  else if (active.has(now)) status = 'safe';
  else status = toRepair ? 'repair' : 'open';

  return {
    status,
    weeks,
    totalWeeks: active.size,
    restWeeks,
    pausedUntil:
      status === 'paused' && pause ? mondayOf(weekIndex(pause.from) + lengthOf(pause)) : null,
  };
}

// The Monday that starts a week index, as a local date.
function mondayOf(week: number): Date {
  const utc = new Date((week * 7 - 3) * 86_400_000);
  return new Date(utc.getUTCFullYear(), utc.getUTCMonth(), utc.getUTCDate(), 12);
}

// Ending a pause early keeps the weeks it already covered, and frees this one.
export function endPause(pauses: Pause[], today: Date): Pause[] {
  const now = weekIndex(today);
  return pauses
    .map((p) => (covers(p, now) ? { ...p, weeks: now - weekIndex(p.from) } : p))
    .filter((p) => p.weeks > 0);
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

// Every streak message in one place, so the tone can be read in one go. Never "you missed" or
// "you lost".
export function streakCopy(s: Streak): { headline: string; note: string } {
  const run = `${s.weeks}-week streak`;
  switch (s.status) {
    case 'new':
      return { headline: 'Start a streak', note: 'One session this week starts it.' };
    case 'safe':
      return { headline: run, note: 'This week counts.' };
    case 'open':
      return {
        headline: run,
        note: s.restWeeks
          ? 'One session adds this week. A rest week covers it if not.'
          : 'One session adds this week. Next week works too.',
      };
    case 'repair':
      return { headline: run, note: 'One session this week keeps your streak going.' };
    case 'paused':
      return {
        headline: 'Streak paused',
        note: `${plural(s.weeks, 'week')} saved. Paused until ${formatDay(s.pausedUntil!)}.`,
      };
    case 'ended':
      return {
        headline: plural(s.totalWeeks, 'active week'),
        note: 'Those stay counted. One session this week starts a new streak.',
      };
  }
}
