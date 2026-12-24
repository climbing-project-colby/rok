import { Redirect } from 'expo-router';

// Step 10 spike (throwaway): the overlay scene drawn with Skia.
import { SkiaHost } from '@/dev/spike/SkiaHost';
import { SpikeScreen } from '@/dev/spike/SpikeScreen';

export default function SpikeSkia() {
  if (!__DEV__) return <Redirect href="/" />;
  return <SpikeScreen title="Skia" Scene={SkiaHost} />;
}
