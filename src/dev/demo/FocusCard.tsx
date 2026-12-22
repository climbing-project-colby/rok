import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Button, Card, Text } from '@/components/ui';
import { spacing } from '@/theme/tokens';

import { history, moments, reviewProblem } from './data';
import { useDemo } from './DemoContext';

export const focusAnswers = {
  Better: 'Nice. Keep it for one more session.',
  Same: 'That takes a while. Same cue again.',
  "Didn't try": "It'll be here when you're ready.",
} as const;
export type FocusAnswer = keyof typeof focusAnswers;

// Home's first card: "What do I work on next?". It holds the waiting review too, so Home says
// it once. When a cue was already taken to the wall, it asks how that went first.
export function FocusCard() {
  const { focus, setFocus, focusResult, setFocusResult } = useDemo();
  const cue = focus?.cue ?? moments[0].cue;

  if (focus) {
    return (
      <Card style={styles.card}>
        <Text variant="footnote" color="textSecondary">
          Your last focus
        </Text>
        <Text variant="title3">{cue}</Text>
        <Text variant="headline" role="heading" aria-level={2}>
          How did it go?
        </Text>
        <View style={styles.answers} role="group" aria-label="How did it go?">
          {(Object.keys(focusAnswers) as FocusAnswer[]).map((answer) => (
            <Button
              key={answer}
              label={answer}
              variant="secondary"
              onPress={() => {
                setFocusResult(answer);
                setFocus(null);
              }}
            />
          ))}
        </View>
      </Card>
    );
  }

  return (
    <Card style={styles.card}>
      <Text variant="headline" role="heading" aria-level={2}>
        Next session
      </Text>
      {focusResult ? (
        <Text variant="subhead" aria-live="polite">
          {focusAnswers[focusResult]}
        </Text>
      ) : null}
      <Text variant="title3">{cue}</Text>
      <Text variant="footnote" color="textSecondary">
        From your review of {history[0].title}
      </Text>
      <Button
        label="Film this"
        onPress={() => {
          setFocusResult(null);
          setFocus({ problem: reviewProblem, cue });
          router.push('/_dev/demo/capture?mode=video');
        }}
      />
      <Button
        label="Open review"
        variant="secondary"
        onPress={() => router.push('/_dev/demo/review/results')}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm },
  answers: { gap: spacing.xs },
});
