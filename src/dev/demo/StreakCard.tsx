import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button, Card, Icon, Sheet, Text } from '@/components/ui';
import { borderWidth, radii, size, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

import { MAX_PAUSE_WEEKS, streakCopy, type Streak } from './streak';
import { type Week } from './week';

const PAUSE_CHOICES = [2, 4, 8, MAX_PAUSE_WEEKS];

// Home's week (D22, D51): the streak, the seven days, and the weekly goal as its own row. One
// session keeps the streak; the goal is extra and can never break it.
export function StreakCard({
  streak,
  week,
  goal,
  onPause,
  onResume,
}: {
  streak: Streak;
  week: Week;
  goal: number;
  onPause: (weeks: number) => void;
  onResume: () => void;
}) {
  const { colors } = useTheme();
  const [choosing, setChoosing] = useState(false);
  const { headline, note } = streakCopy(streak);
  const paused = streak.status === 'paused';
  const running = paused || ['safe', 'open', 'repair'].includes(streak.status);
  const rest = running && !paused ? `Rest weeks ready: ${streak.restWeeks}` : null;
  const goalLine =
    week.sessions >= goal ? 'Weekly goal met' : `Weekly goal: ${week.sessions} of ${goal}`;

  return (
    <Card style={styles.card}>
      <View accessible aria-label={`${headline}. ${note}`} style={styles.head}>
        <View style={[styles.flame, { backgroundColor: colors.accent }]}>
          <Icon name={paused ? 'pause' : 'flame'} size="lg" color={colors.onAccent} />
        </View>
        <View style={styles.headText}>
          <Text variant="title2" style={styles.numbers}>
            {headline}
          </Text>
          <Text variant="subhead" color="textSecondary">
            {note}
          </Text>
        </View>
      </View>

      <View aria-hidden style={styles.days}>
        {week.days.map((d) => (
          <View key={d.name} style={styles.day}>
            <Text
              variant="caption"
              dense
              color={d.isToday ? 'textPrimary' : 'textSecondary'}
              style={d.isToday ? styles.bold : null}
            >
              {d.letter}
            </Text>
            <View
              style={[
                styles.dot,
                d.climbed
                  ? { backgroundColor: colors.accent }
                  : { backgroundColor: d.isFuture ? 'transparent' : colors.surfaceAlt },
                d.isFuture &&
                  !d.climbed && { borderColor: colors.hairline, borderWidth: borderWidth.hairline },
                d.isToday &&
                  !d.climbed && { borderColor: colors.accent, borderWidth: borderWidth.thick },
              ]}
            >
              {d.climbed ? <Icon name="checkmark" size="sm" color={colors.onAccent} /> : null}
            </View>
          </View>
        ))}
      </View>

      {/* The goal: one segment per session. */}
      <View accessible aria-label={goalLine} style={styles.goalRow}>
        <Text variant="footnote" color="textSecondary" style={styles.numbers}>
          {goalLine}
        </Text>
        <View aria-hidden style={styles.goal}>
          {Array.from({ length: goal }, (_, i) => (
            <View
              key={i}
              style={[
                styles.seg,
                { backgroundColor: i < week.sessions ? colors.accent : colors.surfaceAlt },
              ]}
            />
          ))}
        </View>
      </View>

      {running ? (
        <View style={styles.foot}>
          <Text variant="footnote" color="textSecondary">
            {rest}
          </Text>
          <Button
            label={paused ? 'Resume streak' : 'Pause streak'}
            variant="ghost"
            onPress={paused ? onResume : () => setChoosing(true)}
          />
        </View>
      ) : null}

      <Sheet visible={choosing} onClose={() => setChoosing(false)} title="Pause your streak">
        <Text variant="body" color="textSecondary">
          It stays as it is while you&apos;re away. Resume any time.
        </Text>
        {PAUSE_CHOICES.map((weeks) => (
          <Button
            key={weeks}
            label={`${weeks} weeks`}
            variant="secondary"
            onPress={() => {
              setChoosing(false);
              onPause(weeks);
            }}
          />
        ))}
      </Sheet>
    </Card>
  );
}

const FLAME = 52; // the streak badge
const SEGMENT = 6; // one session's bar in the goal row

const styles = StyleSheet.create({
  card: { gap: spacing.md },
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  flame: {
    width: FLAME,
    height: FLAME,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headText: { flex: 1, gap: spacing.hair },
  numbers: { fontVariant: ['tabular-nums'] },
  days: { flexDirection: 'row', justifyContent: 'space-between' },
  day: { alignItems: 'center', gap: spacing.xxs },
  dot: {
    width: size.weekDot,
    height: size.weekDot,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bold: { fontWeight: '700' },
  goalRow: { gap: spacing.xxs },
  goal: { flexDirection: 'row', gap: spacing.xxs },
  seg: { flex: 1, height: SEGMENT, borderRadius: radii.full },
  foot: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
});
