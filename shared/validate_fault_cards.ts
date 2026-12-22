import Ajv from 'ajv';

import schema from './schemas/fault_card.schema.json';

// Checks the coaching cards before anyone can approve or use them. Used by tests only (ajv is
// a development dependency), never shipped in the app.

export const MAX_CUE_WORDS = 12;

// Never in coaching text: body talk (rule 8), "best" style claims (D53), training we don't
// give, pushing people to commit, and states a video can't show (D42).
export const BANNED = [
  /\bweigh\w*/i,
  /\b(kg|lbs?|heavy|heavier|fat|skinny|slim)\b/i,
  /\b(optimal|best|correct|better|ideal)\b/i,
  /\b(campus\w*|hangboard\w*|fingerboard\w*|full[- ]crimp\w*|finger strength)\b/i,
  /\bcommit\w*/i,
  /\b(afraid|scared|fear\w*|weak\w*|lazy)\b/i,
  /\b(grade up|raise your grade|climb harder)\b/i,
];

// `_` allows the schema's "if / then" rules without ajv's strict-mode complaints.
const check = new Ajv({ allErrors: true, strict: false }).compile(schema);

type Card = Record<string, unknown> & {
  id?: string;
  kind?: string;
  cue?: string;
  drill?: { name?: string; steps?: string[] };
};

// Everything a climber could read.
const climberText = (c: Card) =>
  [
    c.name,
    c.visible_sign,
    c.cue,
    c.why_it_helps,
    c.question,
    c.drill?.name,
    ...(c.drill?.steps ?? []),
    ...((c.likely_causes as string[] | undefined) ?? []),
    ...((c.exceptions as string[] | undefined) ?? []),
  ].join(' ');

export function validateCards(cards: unknown[]): string[] {
  const errors: string[] = [];
  const seen = new Set<string>();
  for (const card of cards as Card[]) {
    const id = card.id ?? '(no id)';
    if (!check(card as unknown)) {
      errors.push(...(check.errors ?? []).map((e) => `${id}: ${e.instancePath} ${e.message}`));
    }
    if (seen.has(id)) errors.push(`${id}: duplicate id`);
    seen.add(id);
    const words = (card.cue ?? '').trim().split(/\s+/).length;
    if (words > MAX_CUE_WORDS) errors.push(`${id}: cue is ${words} words`);
    for (const word of BANNED) {
      const hit = climberText(card).match(word);
      if (hit) errors.push(`${id}: banned word "${hit[0]}"`);
    }
  }
  return errors;
}
