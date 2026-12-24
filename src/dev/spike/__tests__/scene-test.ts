import { dots, figurePath, holdAt, holds } from '../scene';

it('draws the scene step 10 asks for', () => {
  expect(holds).toHaveLength(60);
  expect(dots).toHaveLength(12);
  expect(figurePath(0, 300, 200, 0)).toMatch(/^M /);
  expect(figurePath(0, 300, 200, 0)).not.toContain('NaN');
});

it('finds the hold under a tap, and nothing on bare wall', () => {
  const h = holds[0];
  expect(holdAt(h.x + h.w / 2, h.y + h.h / 2)).toBe(h.id);
  expect(holdAt(0.99, 0.99)).toBeNull();
});
