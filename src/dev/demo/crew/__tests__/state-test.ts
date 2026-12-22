import { initialCrew } from '../data';
import {
  addClimb,
  canShare,
  canViewPost,
  chalkSummary,
  crewAllowed,
  crewReducer,
  feedFor,
  findClimber,
  findPost,
  groupFeed,
  MAX_CLIMBS,
  postsBy,
  proudText,
  pyramid,
  removeClimb,
  sessionStats,
  setResult,
  shownClimbs,
  statsFor,
  visibleComments,
  type CrewAction,
} from '../state';
import { ME, type CrewState, type Draft } from '../types';

const run = (...actions: CrewAction[]) => actions.reduce(crewReducer, initialCrew);
const raw = (state: CrewState, id: string) => state.posts.find((p) => p.id === id)!;
const ids = (state: CrewState) => feedFor(state).map((p) => p.id);

const draft: Draft = {
  title: ' Evening session ',
  proud: 'good',
  ownWords: '',
  hideGrades: false,
  betaWelcome: false,
  gym: 'Chalk Yard',
  climbs: [
    { id: 'a', grade: 'V3', result: 'flash' },
    { id: 'b', grade: 'V4', result: 'sent' },
  ],
  clip: false,
  caption: '',
  audience: 'followers',
};
const today = new Date(2099, 0, 1);

describe('who can see posts', () => {
  it('shows your posts and those of climbers who approved you', () => {
    expect(ids(initialCrew)).toEqual(['p1', 'p2', 'p3', 'p4', 'p5']);
  });

  it('hides unfollowed and only-requested climbers, including by direct link', () => {
    expect(findPost(initialCrew, 'p6')).toBeUndefined();
    const requested = run({ type: 'follow', id: 'priya' });
    expect(requested.following.priya).toBe('requested');
    expect(findPost(requested, 'p6')).toBeUndefined();
    // Asking again can't turn a request into an approval.
    expect(crewReducer(requested, { type: 'follow', id: 'priya' })).toBe(requested);
  });

  it("shows your Only me posts to you, and never anyone else's", () => {
    expect(canViewPost(initialCrew, raw(initialCrew, 'p4'))).toBe(true);
    expect(canViewPost(initialCrew, { ...raw(initialCrew, 'p1'), audience: 'me' })).toBe(false);
  });

  it('ignores chalk and comments on posts you cannot see', () => {
    const s = run({ type: 'toggleChalk', id: 'p6' }, { type: 'comment', id: 'p6', text: 'Hi' });
    expect(raw(s, 'p6')).toEqual(raw(initialCrew, 'p6'));
  });
});

describe('following', () => {
  it('cancels a request and unfollows', () => {
    const cancelled = run({ type: 'follow', id: 'priya' }, { type: 'unfollow', id: 'priya' });
    expect(cancelled.following.priya).toBe('none');
    expect(ids(run({ type: 'unfollow', id: 'maya' }))).toEqual(['p2', 'p3', 'p4']);
  });

  it('approves without following back, and only if they asked', () => {
    const s = run({ type: 'approve', id: 'theo' });
    expect(s.followers).toContain('theo');
    expect(s.requests).toEqual(['lena']);
    expect(s.following.theo).toBeUndefined();
    expect(run({ type: 'approve', id: 'priya' }).followers).not.toContain('priya');
  });

  it('declines requests and removes followers', () => {
    const s = run({ type: 'decline', id: 'theo' }, { type: 'removeFollower', id: 'maya' });
    expect(s.requests).toEqual(['lena']);
    expect(s.followers).toEqual(['jonah']);
    // Removing a follower doesn't change who you follow.
    expect(s.following.maya).toBe('following');
  });

  it('blocking cuts ties both ways and hides profile, posts and comments', () => {
    const s = run({ type: 'block', id: 'maya' }, { type: 'block', id: 'lena' });
    expect(findClimber(s, 'maya')).toBeUndefined();
    expect(findPost(s, 'p1')).toBeUndefined();
    expect(s.followers).toEqual(['jonah']);
    expect(s.requests).toEqual(['theo']);
    expect(visibleComments(s, raw(s, 'p3'))).toEqual([]);
    expect(crewReducer(s, { type: 'follow', id: 'maya' })).toBe(s);
  });
});

describe('sessions', () => {
  it('counts sends, flashes and the top sent grade, never a project', () => {
    expect(sessionStats(raw(initialCrew, 'p1').climbs)).toEqual({
      top: 'V4',
      sends: 5,
      flashes: 2,
      projects: 1,
    });
    expect(sessionStats([{ id: 'x', grade: 'V7', result: 'project' }])).toEqual({
      top: null,
      sends: 0,
      flashes: 0,
      projects: 1,
    });
  });

  it('draws easiest first and keeps same-grade order', () => {
    const order = pyramid(raw(initialCrew, 'p1').climbs).map((c) => c.id);
    expect(order).toEqual(['p1-0', 'p1-1', 'p1-2', 'p1-3', 'p1-5', 'p1-4']);
  });

  it('adds, re-marks and removes climbs on a draft, up to a limit', () => {
    let d = addClimb(draft, 'V5', 'project', 'c');
    d = setResult(d, 'c', 'sent');
    expect(d.climbs.at(-1)).toEqual({ id: 'c', grade: 'V5', result: 'sent' });
    expect(removeClimb(d, 'a').climbs.map((c) => c.id)).toEqual(['b', 'c']);
    const full = {
      ...draft,
      climbs: Array.from({ length: MAX_CLIMBS }, (_, i) => ({
        id: `${i}`,
        grade: 'V0' as const,
        result: 'sent' as const,
      })),
    };
    expect(addClimb(full, 'V1', 'sent', 'z')).toBe(full);
  });

  it('counts finished climbs across the sessions you can see', () => {
    expect(statsFor(postsBy(initialCrew, 'maya'))).toEqual({ climbs: 8, hardest: 'V5' });
    expect(statsFor(postsBy(initialCrew, ME))).toEqual({ climbs: 4, hardest: 'V3' });
    expect(statsFor(postsBy(initialCrew, 'priya'))).toEqual({ climbs: 0, hardest: null });
  });
});

describe('sharing', () => {
  it('needs a title, a gym and at least one climb', () => {
    expect(canShare(draft)).toBe(true);
    for (const patch of [{ title: '  ' }, { gym: null }, { climbs: [] }] as Partial<Draft>[]) {
      const bad = { ...draft, ...patch };
      expect(canShare(bad)).toBe(false);
      expect(run({ type: 'share', draft: bad, date: today })).toBe(initialCrew);
    }
  });

  it('puts the new post first, trimmed, with no extra fields anywhere', () => {
    const extra = {
      ...draft,
      heightCm: 1,
      climbs: [{ ...draft.climbs[0], scores: [1] }],
    } as unknown as Draft;
    const s = run({ type: 'share', draft: extra, date: today });
    const post = feedFor(s)[0];
    expect(post).toMatchObject({ authorId: ME, title: 'Evening session', video: false });
    expect(Object.keys(post).sort()).toEqual(Object.keys(raw(initialCrew, 'p1')).sort());
    expect(Object.keys(post.climbs[0]).sort()).toEqual(['grade', 'id', 'result']);
  });

  it('keeps the newest first when two posts share a date', () => {
    const s = run(
      { type: 'share', draft, date: today },
      { type: 'share', draft: { ...draft, title: 'Second' }, date: today },
    );
    expect(feedFor(s)[0].title).toBe('Second');
    expect(new Set(s.posts.map((p) => p.id)).size).toBe(s.posts.length);
  });
});

describe('posts', () => {
  it('turns chalk on and off', () => {
    const on = run({ type: 'toggleChalk', id: 'p1' });
    expect(raw(on, 'p1').chalkedByMe).toBe(true);
    expect(raw(crewReducer(on, { type: 'toggleChalk', id: 'p1' }), 'p1').chalkedByMe).toBe(false);
  });

  it('adds trimmed comments and ignores blank ones', () => {
    const s = run({ type: 'comment', id: 'p1', text: ' Nice ' });
    expect(raw(s, 'p1').comments.at(-1)).toMatchObject({ authorId: ME, text: 'Nice' });
    expect(run({ type: 'comment', id: 'p1', text: '  ' })).toBe(initialCrew);
  });

  it('deletes only your own posts', () => {
    const s = run({ type: 'deletePost', id: 'p3' }, { type: 'deletePost', id: 'p1' });
    expect(s.posts.map((p) => p.id)).toEqual(['p1', 'p2', 'p4', 'p5', 'p6']);
  });

  it('resets', () => {
    const s = run({ type: 'block', id: 'maya' }, { type: 'deletePost', id: 'p3' });
    expect(crewReducer(s, { type: 'reset' })).toBe(initialCrew);
  });
});

describe('kinder cards (D57)', () => {
  const hidden = run({ type: 'share', draft: { ...draft, hideGrades: true }, date: today });
  const post = feedFor(hidden)[0];

  it('gives viewers no grade anywhere when grades are hidden', () => {
    expect(shownClimbs(post).map((c) => c.grade)).toEqual([null, null]);
    expect(sessionStats(shownClimbs(post))).toMatchObject({ top: null, sends: 2, flashes: 1 });
    expect(statsFor([post])).toEqual({ climbs: 2, hardest: null });
  });

  it('does not sort hidden climbs by difficulty', () => {
    const climbs = [
      { id: 'hard', grade: 'V6', result: 'sent' },
      { id: 'easy', grade: 'V1', result: 'sent' },
    ] as const;
    const shown = shownClimbs({ climbs: [...climbs], hideGrades: true });
    expect(pyramid(shown).map((c) => c.id)).toEqual(['hard', 'easy']);
  });

  it('leads with the picked moment, and cheers only unless asked', () => {
    expect(post).toMatchObject({ proud: 'Good session', betaWelcome: false });
    expect(proudText({ proud: 'own', ownWords: ' Topped out calm ' })).toBe('Topped out calm');
    expect(proudText({ proud: 'own', ownWords: '  ' })).toBe('Good session');
  });

  it('names who chalked first, and never names or counts blocked climbers', () => {
    expect(chalkSummary(initialCrew, raw(initialCrew, 'p2'))).toEqual({
      text: 'You and 3 others',
      count: 4,
    });
    const s = run({ type: 'block', id: 'maya' });
    expect(chalkSummary(s, raw(s, 'p3'))).toEqual({ text: 'Jonah', count: 1 });
  });

  it('groups one person’s posts from one day, newest first', () => {
    const s = run(
      { type: 'share', draft, date: today },
      { type: 'share', draft: { ...draft, title: 'Second' }, date: today },
    );
    const groups = groupFeed(feedFor(s));
    expect(groups[0].map((p) => p.title)).toEqual(['Second', 'Evening session']);
    expect(groups.flat()).toHaveLength(feedFor(s).length);
  });

  it('never posts the ready session by itself', () => {
    expect(initialCrew.sessionOffer).toBe(true);
    const dismissed = run({ type: 'dismissOffer' });
    expect(dismissed.posts).toBe(initialCrew.posts);
    expect(run({ type: 'share', draft, date: today }).sessionOffer).toBe(true);
    const shared = run({ type: 'share', draft, date: today, fromSession: true });
    expect(shared.sessionOffer).toBe(false);
    expect(shared.posts).toHaveLength(initialCrew.posts.length + 1);
  });
});

it('is for adults; an unknown age is allowed in the demo only', () => {
  expect([17, 18, null].map(crewAllowed)).toEqual([false, true, true]);
});
