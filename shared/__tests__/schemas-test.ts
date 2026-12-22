/// <reference types="node" />
// Reads files, so it needs Node's types. The app never does.
import Ajv from 'ajv';
import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';

import { canRead } from '../../src/lib/schemaVersion';
import faults from '../fault_cards/faults.json';
import strengths from '../fault_cards/strengths.json';
import events from '../schemas/events.schema.json';

const root = join(__dirname, '..');
const read = (path: string) => JSON.parse(readFileSync(join(root, path), 'utf8'));
const ajv = new Ajv({ allErrors: true, strict: false });
for (const file of readdirSync(join(root, 'schemas'))) {
  ajv.addSchema(read(`schemas/${file}`), file);
}

// The same examples are round-tripped through Pydantic in worker/tests.
describe.each(readdirSync(join(root, 'examples')))('%s', (file) => {
  const example = read(`examples/${file}`);
  const schema = file.replace('.json', '.schema.json');

  it('matches its schema, and nothing extra gets through', () => {
    expect(ajv.validate(schema, example)).toBe(true);
    expect(ajv.validate(schema, { ...example, surprise: 1 })).toBe(false);
  });

  it('is a version the app can read', () => {
    expect(canRead(example)).toBe(true);
    expect(canRead({ ...example, schema_version: 2 })).toBe(false);
  });
});

it('lets the worker report every event a coaching card waits for', () => {
  const known: string[] = events.properties.events.items.properties.kind.enum;
  for (const card of [...faults, ...strengths]) {
    expect(known).toContain(card.measured_signal.event);
  }
});

it('refuses a pose file without feet', () => {
  const pose = read('examples/pose_track.json');
  pose.joint_names = pose.joint_names.map((n: string) => n.replace('left_heel', 'nose'));
  expect(ajv.validate('pose_track.schema.json', pose)).toBe(false);
});
