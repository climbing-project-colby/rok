/// <reference types="node" />
// This test reads files, so it needs Node's types. The app never does.
import { readdirSync, readFileSync, statSync } from 'fs';
import { join } from 'path';

import { isApproved, usableCards } from '../../src/coaching/faultCards';
import faults from '../fault_cards/faults.json';
import strengths from '../fault_cards/strengths.json';
import { validateCards } from '../validate_fault_cards';

const all = [...faults, ...strengths];
const good = faults[0];

describe('the draft cards', () => {
  it('pass every check', () => {
    expect(validateCards(all)).toEqual([]);
    expect([faults.length, strengths.length]).toEqual([12, 6]);
  });

  it('give every fault a drill and every card an exception', () => {
    expect(faults.every((c) => c.kind === 'fault' && c.drill)).toBe(true);
    expect(all.every((c) => c.exceptions.length > 0)).toBe(true);
  });

  it('are all still drafts, so none reaches a climber', () => {
    expect(all.every((c) => c.status === 'draft' && c.reviewed_by === null)).toBe(true);
    expect(usableCards()).toEqual([]);
  });

  it('are all on the setter’s review sheet, with the same cue', () => {
    const sheet = readFileSync(join(__dirname, '../../docs/coaching/setter-review.md'), 'utf8');
    for (const c of all) {
      expect(sheet).toContain(c.id);
      expect(sheet).toContain(c.cue);
    }
  });
});

describe('the validator', () => {
  const problems = (patch: object) => validateCards([{ ...good, ...patch }]).join('\n');

  it('refuses long cues, banned words and duplicate ids', () => {
    expect(problems({ cue: 'one two three four five six seven eight nine ten a b c' })).toMatch(
      '13 words',
    );
    expect(problems({ why_it_helps: 'It takes your weight off.' })).toMatch('banned word');
    expect(problems({ cue: 'The best way to stand.' })).toMatch('banned word');
    expect(validateCards([good, good]).join()).toMatch('duplicate id');
  });

  it('refuses a fault without a drill or an exception', () => {
    expect(problems({ drill: undefined })).toMatch('drill');
    expect(problems({ exceptions: [] })).toMatch('exceptions');
  });

  it('refuses "research" with no source, and approval with no reviewer', () => {
    expect(problems({ evidence: 'research' })).toMatch('sources');
    expect(problems({ status: 'approved' })).toMatch('reviewed_by');
    expect(isApproved({ status: 'approved', reviewed_by: null, reviewed_at: null })).toBe(false);
    expect(
      isApproved({ status: 'approved', reviewed_by: 'Setter', reviewed_at: '2027-01-05' }),
    ).toBe(true);
  });
});

it('only faultCards.ts reads the card files, so drafts cannot slip into a screen', () => {
  const root = join(__dirname, '../..');
  const files = (dir: string): string[] =>
    readdirSync(dir).flatMap((name) => {
      const path = join(dir, name);
      return statSync(path).isDirectory() ? files(path) : /\.tsx?$/.test(name) ? [path] : [];
    });
  const readers = [...files(join(root, 'src')), ...files(join(root, 'app'))].filter((f) =>
    /fault_cards\/.*\.json/.test(readFileSync(f, 'utf8')),
  );
  expect(readers.map((f) => f.split(/[\\/]/).pop())).toEqual(['faultCards.ts']);
});
