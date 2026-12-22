import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Button, Text } from '@/components/ui';
import { layout, spacing } from '@/theme/tokens';

// The end of Essentials (D56): straight to something useful. The climber type is offered, not
// required.
export function Landing({
  top,
  bottom,
  onHome,
}: {
  top: number; // space for the header
  bottom: number; // safe area
  onHome: () => void;
}) {
  return (
    <View style={[styles.page, { paddingTop: top, paddingBottom: bottom + spacing.sm }]}>
      <View style={styles.words}>
        <Text variant="display" role="heading" aria-level={1} style={styles.center}>
          You’re set up
        </Text>
        <Text variant="body" style={styles.center}>
          Photograph a problem for suggested beta, or film a climb for one thing to try.
        </Text>
      </View>
      <View style={styles.actions}>
        <Button
          label="Read your first route"
          onPress={() => router.replace('/_dev/demo/capture?mode=photo')}
        />
        <Button
          label="Film your first climb"
          variant="secondary"
          onPress={() => router.replace('/_dev/demo/capture?mode=video')}
        />
        <Button
          label="Find your climber type"
          accessibilityHint="Optional questions about how you climb"
          variant="ghost"
          onPress={() => router.replace('/_dev/demo/onboarding?part=type')}
        />
        <Button label="Go to Home" variant="ghost" onPress={onHome} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    width: '100%',
    maxWidth: layout.maxContent,
    alignSelf: 'center',
    paddingHorizontal: spacing.screen,
    justifyContent: 'space-between',
  },
  words: { flex: 1, justifyContent: 'center', gap: spacing.sm },
  actions: { gap: spacing.xs },
  center: { textAlign: 'center' },
});
