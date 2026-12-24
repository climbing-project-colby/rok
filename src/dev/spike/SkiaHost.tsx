// Phones: Skia is built into Expo Go, so it can be drawn straight away.
import SkiaScene from './SkiaScene';
import type { SceneProps } from './scene';

export function SkiaHost(props: SceneProps) {
  return <SkiaScene {...props} />;
}
