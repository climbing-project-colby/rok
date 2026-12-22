import type { Grade } from '@/components/ui';

import type { Figure } from '../DemoContext';

// The demo user's id. Their name, gym and grade come from useDemo(), never a second copy here.
export const ME = 'me';

// What anyone can see on a climber's page, like the top of an Instagram profile: the name, the
// climber drawing they picked (D37), a short line they wrote, and their follow counts. The gym,
// stats and sessions stay hidden until they approve you (D36).
export type Climber = {
  id: string;
  name: string;
  gym: string;
  figure?: Figure;
  bio?: string;
  followers?: number;
  following?: number;
};

// none → requested (they haven't answered) → following (they approved you)
export type FollowStatus = 'none' | 'requested' | 'following';
export type Audience = 'followers' | 'me';
// sent = topped after more than one try; flash = first try; project = not topped yet.
export type Result = 'flash' | 'sent' | 'project';

export type Comment = { id: string; authorId: string; text: string };

// One problem in a session: its grade and how it went. Nothing else (no tries, no scores).
export type SessionClimb = { id: string; grade: Grade; result: Result };
// A climb as a viewer gets it. No grade when the climber hid them.
export type ShownClimb = { id: string; grade: Grade | null; result: Result };

// What a card leads with (D57): a moment its climber picks, so a V1 day reads as well as a V7 day.
export type Proud = 'first' | 'finally' | 'style' | 'good' | 'own';

// A post is a session (decision D25, after Strava's activities): a gym, a day, and the climbs.
// What a climber chooses to share. There is deliberately nowhere to put scores, coaching, pose
// or body data (rule 7). `gym` is picked from a list, never GPS. The day, never the time.
export type CrewPost = {
  id: string;
  authorId: string;
  title: string;
  proud: string; // the card's headline
  gym: string;
  date: Date;
  climbs: SessionClimb[];
  video: boolean; // a highlight clip of one climb
  caption: string;
  audience: Audience;
  hideGrades: boolean;
  betaWelcome: boolean; // false = cheers only, the default: ask before giving beta
  chalkedBy: string[]; // other climbers' ids; yours is `chalkedByMe`
  chalkedByMe: boolean;
  comments: Comment[];
};

// The New post form. null = not chosen yet.
export type Draft = {
  title: string;
  proud: Proud;
  ownWords: string; // the headline when `proud` is 'own'
  hideGrades: boolean;
  betaWelcome: boolean;
  gym: string | null;
  climbs: SessionClimb[];
  clip: boolean;
  caption: string;
  audience: Audience;
};

export type CrewState = {
  climbers: Climber[];
  posts: CrewPost[];
  following: Record<string, FollowStatus>;
  followers: string[];
  requests: string[]; // people asking to follow you
  blocked: string[];
  sessionOffer: boolean; // a logged session is waiting as a draft. Never posted by itself.
  nextId: number;
};
