import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Button, SketchUnderline, Text } from '@/components/ui';
import { ClimbHero } from '@/dev/demo/climb/ClimbHero';
import { DemoScreen } from '@/dev/demo/DemoScreen';
import { spacing } from '@/theme/tokens';

// Screen 1 (D20): the scene shows what the app does (scan, suggested beta, climb), so it gets
// most of the screen. Below it: the promise from screens.md, one line and one button.
export default function Welcome() {
  return (
    <DemoScreen
      pinned
      footer={
        <>
          <Button label="Get started" onPress={() => router.push('/_dev/demo/sign-in')} />
          {/* What the app does, before asking for anything (D56). */}
          <Button
            label="See an example"
            variant="secondary"
            onPress={() => router.push('/_dev/demo/example')}
          />
          <Text variant="footnote" color="textSecondary" style={styles.center}>
            Test version, thanks for helping.
          </Text>
        </>
      }
    >
      <ClimbHero />
      <View style={styles.words}>
        <Text variant="largeTitle" role="heading" aria-level={1} style={styles.center}>
          See the beta. Fix your technique.
        </Text>
        <SketchUnderline draw />
        <Text variant="body" style={styles.center}>
          Suggested moves that fit your reach, and one thing to try from every climb you film.
        </Text>
      </View>
    </DemoScreen>
  );
}

const styles = StyleSheet.create({
  words: { alignItems: 'center', gap: spacing.xs },
  center: { textAlign: 'center' },
});
