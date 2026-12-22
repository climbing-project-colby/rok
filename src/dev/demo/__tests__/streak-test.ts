import { endPause, streakCopy, streakOf, weekIndex, type Pause, type Streak } from '../streak';
import { weekOf } from '../week';

// Week n counts from Monday 5 January 2026. `day` 0 is Monday.
const at = (n: number, day = 2) => new Date(2026, 0, 5 + n * 7 + day, 12);
const log = (...weeks: number[]) => weeks.map((n) => ({ date: at(n), climbs: 3 }));
const run = (weeks: number[], today: number, pauses?: Pause[]) =>
  streakOf(log(...weeks), at(today, 4), pauses);

describe('weeks', () => {
  it('turns over on Monday, not Sunday', () => {
    expect(weekIndex(at(0, 6))).toBe(weekIndex(at(0, 0)));
    expect(weekIndex(at(1, 0))).toBe(weekIndex(at(0, 0)) + 1);
  });

  it('carries across a year boundary', () => {
    const sessions = [new Date(2026, 11, 30), new Date(2027, 0, 2), new Date(2027, 0, 4)];
    const s = streakOf(
      sessions.map((date) => ({ date, climbs: 1 })),
      new Date(2027, 0, 8),
    );
    expect(s).toMatchObject({ weeks: 2, totalWeeks: 2 }); // 30 Dec and 2 Jan share a week
  });

  it('is not moved by a clock change', () => {
    // US clocks change on 8 March and 1 November 2026.
    for (const [sunday, monday] of [
      [new Date(2026, 2, 8, 23, 30), new Date(2026, 2, 9, 0, 30)],
      [new Date(2026, 10, 1, 23, 30), new Date(2026, 10, 2, 0, 30)],
    ]) {
      expect(weekIndex(monday)).toBe(weekIndex(sunday) + 1);
    }
  });
});

describe('streakOf', () => {
  it('has nothing to say to a brand-new climber', () => {
    expect(run([], 0)).toMatchObject({ status: 'new', weeks: 0, totalWeeks: 0 });
  });

  it('keeps the week with one session, whatever the goal', () => {
    expect(run([0, 1, 2], 2)).toMatchObject({ status: 'safe', weeks: 3 });
  });

  it('never counts the week still under way against you', () => {
    expect(run([0], 1)).toMatchObject({ status: 'open', weeks: 1, restWeeks: 1 });
  });

  it('counts a session logged late', () => {
    const gap = [0, 1, 2, 4, 5];
    expect(run(gap, 5).weeks).toBe(5);
    expect(run([...gap, 3], 5)).toMatchObject({ weeks: 6, restWeeks: 2 });
  });

  it('spends a rest week by itself', () => {
    expect(run([0, 2], 2)).toMatchObject({ status: 'safe', weeks: 2, restWeeks: 0 });
  });

  it('earns one rest week every 4 active weeks and holds at most 2', () => {
    expect(run([0, 1, 2], 2).restWeeks).toBe(1);
    expect(run([0, 1, 2, 3], 3).restWeeks).toBe(2);
    expect(run([0, 1, 2, 3, 4, 5, 6, 7], 7).restWeeks).toBe(2);
  });

  it('is repaired by climbing the next week when no rest week is left', () => {
    expect(run([0], 3)).toMatchObject({ status: 'repair', weeks: 1, restWeeks: 0 });
    expect(run([0, 3], 3)).toMatchObject({ status: 'safe', weeks: 2 });
  });

  it('ends after that, keeps the total, and can start again', () => {
    expect(run([0, 1], 6)).toMatchObject({ status: 'ended', weeks: 0, totalWeeks: 2 });
    expect(run([0, 1, 6], 6)).toMatchObject({ status: 'safe', weeks: 1, totalWeeks: 3 });
  });

  it('waits out a pause without using anything up', () => {
    const pauses = [{ from: at(1), weeks: 8 }];
    expect(run([0], 5, pauses)).toMatchObject({ status: 'paused', weeks: 1, restWeeks: 1 });
    expect(run([0, 9], 9, pauses)).toMatchObject({ status: 'safe', weeks: 2, restWeeks: 1 });
  });

  it('never pauses for more than 12 weeks', () => {
    const forever = [{ from: at(1), weeks: 99 }];
    expect(run([0], 12, forever).status).toBe('paused');
    expect(run([0], 13, forever).status).toBe('open');
    expect(run([0], 16, forever).status).toBe('ended');
  });

  it('keeps the covered weeks when a pause ends early', () => {
    const ended = endPause([{ from: at(1), weeks: 8 }], at(4));
    expect(ended).toEqual([{ from: at(1), weeks: 3 }]);
    expect(run([0, 4], 4, ended)).toMatchObject({ weeks: 2, restWeeks: 1 });
    expect(endPause([{ from: at(4), weeks: 8 }], at(4))).toEqual([]);
  });
});

describe('streak messages', () => {
  const base: Streak = {
    status: 'safe',
    weeks: 5,
    totalWeeks: 9,
    restWeeks: 1,
    pausedUntil: null,
  };
  const all: Streak[] = [
    { ...base, status: 'new' },
    base,
    { ...base, status: 'open' },
    { ...base, status: 'open', restWeeks: 0 },
    { ...base, status: 'repair' },
    { ...base, status: 'paused', pausedUntil: at(9, 0) },
    { ...base, status: 'ended' },
  ];

  it('never says you missed or lost anything', () => {
    for (const s of all) {
      const { headline, note } = streakCopy(s);
      expect(`${headline} ${note}`).not.toMatch(/miss|lost|lose|broke|—/i);
    }
  });
});

describe('weekly goal', () => {
  it('reads exactly at the goal as met', () => {
    const week = weekOf(
      at(0, 4),
      [0, 1, 2].map((d) => ({ date: at(0, d), climbs: 1 })),
    );
    expect(week.sessions).toBe(3);
  });
});
