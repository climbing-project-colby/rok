import { bodyParts, mixPose } from '../bodyShape';

// On a phone these run on the UI thread, where calling a plain JS function kills the app. The web
// and Jest run everything on one thread, so only the compiled captures show the mistake.
type Compiled = { __workletHash?: number; __closure?: unknown[] };

function plainCaptures(fn: Compiled): string[] {
  return (fn.__closure ?? []).flatMap((value) => {
    if (typeof value !== 'function') return [];
    const inner = value as Compiled & { name: string };
    return inner.__workletHash ? plainCaptures(inner) : [inner.name];
  });
}

test.each([bodyParts, mixPose])('%p only calls other worklets', (worklet) => {
  const compiled = worklet as Compiled;
  expect(compiled.__workletHash).toBeDefined(); // or the check below would pass on nothing
  expect(plainCaptures(compiled)).toEqual([]);
});
