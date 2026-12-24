// The frame both spike screens share: the scene, a tap test, a frame meter and the load time.
import { router } from 'expo-router';
import { useState, type ComponentType } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useFrameCallback, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { Button, SegmentedControl, Text } from '@/components/ui';
import { spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

import { holdAt, holds, WALL_ASPECT, type SceneProps } from './scene';

export function SpikeScreen({ title, Scene }: { title: string; Scene: ComponentType<SceneProps> }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [width, setWidth] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [figures, setFigures] = useState('1');
  const [meter, setMeter] = useState('measuring…');
  // Web only: milliseconds since the page was opened. Open the URL directly for a fair number.
  const [shownAfter, setShownAfter] = useState<number | null>(null);
  const height = width / WALL_ASPECT;

  const time = useSharedValue(0);
  const frames = useSharedValue(0);
  const since = useSharedValue(0);
  const worst = useSharedValue(0);
  useFrameCallback((frame) => {
    'worklet';
    time.set(frame.timeSinceFirstFrame);
    frames.set(frames.get() + 1);
    worst.set(Math.max(worst.get(), frame.timeSincePreviousFrame ?? 0));
    const elapsed = frame.timeSinceFirstFrame - since.get();
    if (elapsed >= 1000) {
      scheduleOnRN(
        setMeter,
        `${Math.round((frames.get() * 1000) / elapsed)} fps, slowest frame ${Math.round(worst.get())} ms`,
      );
      frames.set(0);
      worst.set(0);
      since.set(frame.timeSinceFirstFrame);
    }
  });

  return (
    <ScrollView
      style={{ backgroundColor: colors.bg }}
      contentContainerStyle={[styles.page, { paddingTop: insets.top + spacing.sm }]}
    >
      <Text variant="title2" role="heading">
        {title}
      </Text>
      <Text variant="headline" aria-live="polite">
        {meter}
      </Text>
      <Text color="textSecondary">
        {shownAfter === null ? '' : `On screen ${(shownAfter / 1000).toFixed(1)} s after opening. `}
        {holds.length} holds. Tapped: {selected ?? 'none'}
      </Text>
      <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        {/* Responder events carry the tap position on web and phones; a web press doesn't. */}
        {width ? (
          <View
            accessible
            aria-label="Test wall. Tap a hold."
            onStartShouldSetResponder={() => true}
            onResponderRelease={(e) => {
              const { locationX, locationY } = e.nativeEvent;
              setSelected(holdAt(locationX / width, locationY / height));
            }}
            style={{ width, height }}
          >
            <View
              pointerEvents="none"
              style={{ width, height }}
              onLayout={() => setShownAfter((t) => t ?? Math.round(performance.now()))}
            >
              <Scene
                width={width}
                height={height}
                selected={selected}
                time={time}
                figures={Number(figures)}
              />
            </View>
          </View>
        ) : null}
      </View>
      <SegmentedControl
        accessibilityLabel="Moving figures"
        options={[
          { value: '1', label: '1 figure' },
          { value: '5', label: '5' },
          { value: '20', label: '20' },
        ]}
        value={figures}
        onChange={setFigures}
      />
      <Button label="Back" variant="ghost" onPress={() => router.back()} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({ page: { padding: spacing.md, gap: spacing.sm } });
