import { StyleSheet, View } from 'react-native';

import { Card, Text } from '@/components/ui';
import { radii, spacing } from '@/theme/tokens';

import type { ReviewFocus } from '../DemoContext';
import { HeaderButton } from '../HeaderButton';

// The one thing to try, on the camera screen, so it's the last thing read before climbing.
export function FocusChip({ focus, onClear }: { focus: ReviewFocus; onClear: () => void }) {
  return (
    <Card style={styles.chip}>
      <View
        style={styles.text}
        accessible
        aria-label={`Your focus for ${focus.problem}: ${focus.cue}`}
      >
        <Text variant="footnote" color="textSecondary">
          {focus.problem}
        </Text>
        <Text variant="subhead">{focus.cue}</Text>
      </View>
      <HeaderButton icon="close" label="Clear focus" onPress={onClear} />
    </Card>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radii.control,
  },
  text: { flex: 1 },
});
