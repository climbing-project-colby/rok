import { Redirect } from 'expo-router';

// Step 10 spike (throwaway): the overlay scene drawn with react-native-svg.
import { SpikeScreen } from '@/dev/spike/SpikeScreen';
import { SvgScene } from '@/dev/spike/SvgScene';

export default function SpikeSvg() {
  if (!__DEV__) return <Redirect href="/" />;
  return <SpikeScreen title="SVG" Scene={SvgScene} />;
}
