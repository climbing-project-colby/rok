// Web: download Skia (CanvasKit, several MB) first, then load the scene. That wait is part of
// what this spike measures. The file is copied to public/ by `npx setup-skia-web public`.
import { WithSkiaWeb } from '@shopify/react-native-skia/lib/module/web';

import { Text } from '@/components/ui';

import type { SceneProps } from './scene';

export function SkiaHost(props: SceneProps) {
  return (
    <WithSkiaWeb
      getComponent={() => import('./SkiaScene')}
      componentProps={props}
      opts={{ locateFile: (file: string) => `/${file}` }}
      fallback={<Text>Loading Skia…</Text>}
    />
  );
}
