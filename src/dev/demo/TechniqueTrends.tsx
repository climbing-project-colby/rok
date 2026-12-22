import { StyleSheet, View } from 'react-native';

import { Card, Text } from '@/components/ui';
import { spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

import { pillars } from './data';

// Profile's progress (D34, D41): one row per pillar with its band and one visible fact. No
// scores. Nothing to tap: it's a read-out.
export function TechniqueTrends() {
  const { colors } = useTheme();
  return (
    <Card style={styles.card}>
      {pillars.map((p, i) => {
        const band = p.band ?? 'Not measured yet';
        return (
          <View
            key={p.key}
            accessible
            aria-label={`${p.label}: ${band}. ${p.fact}.`}
            style={[
              styles.row,
              i > 0
                ? { borderTopWidth: StyleSheet.hairlineWidth, borderColor: colors.hairline }
                : null,
            ]}
          >
            <View style={styles.head}>
              <Text variant="headline" style={styles.label}>
                {p.label}
              </Text>
              <Text variant="subhead" color={p.band ? 'textPrimary' : 'textSecondary'}>
                {band}
              </Text>
            </View>
            <Text variant="footnote" color="textSecondary">
              {p.fact}
            </Text>
          </View>
        );
      })}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { paddingVertical: spacing.xxs },
  row: { gap: spacing.hair, paddingVertical: spacing.sm },
  head: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', gap: spacing.sm },
  label: { flex: 1 },
});
