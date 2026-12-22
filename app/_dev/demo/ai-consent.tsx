import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Button, Card, Text } from '@/components/ui';
import { useDemo } from '@/dev/demo/DemoContext';
import { DemoScreen } from '@/dev/demo/DemoScreen';
import { spacing } from '@/theme/tokens';

// Shown before the first upload (D50). Separate from the terms and the training opt-in. The
// demo only remembers the answer; the real app writes `ai_consents` rows, and the database
// refuses uploads without them. A change to this wording needs a new consent version.
const points = [
  {
    title: 'What is sent',
    body: 'The photo or video you choose goes to Modal, which runs Rok’s climbing models. Measurements from it, and your height and wingspan when a tip needs them, go to Anthropic to word your feedback. Anthropic never gets your photo or video.',
  },
  {
    title: 'Why',
    body: 'To find holds, suggest beta and pick one thing to try. Nothing works on your own photos and videos without it.',
  },
  {
    title: 'How long it’s kept',
    body: 'Modal keeps what it processes for up to 7 days. Anthropic deletes what it gets within 30 days, or keeps it longer if its safety checks flag it. Rok deletes your video after 30 days unless you keep it.',
  },
  {
    title: 'Changing your mind',
    body: 'Turn it off any time in Profile, Privacy and data.',
  },
];

export default function AiConsent() {
  const { setAiConsent } = useDemo();
  return (
    <DemoScreen
      title="Before your first upload"
      footer={
        <View style={styles.footer}>
          <Button
            label="I agree"
            onPress={() => {
              setAiConsent(true);
              router.back();
            }}
          />
          <Button label="Not now" variant="ghost" onPress={() => router.back()} />
        </View>
      }
    >
      <Text variant="body">
        Rok uses two outside companies, Modal and Anthropic, to read your climbs.
      </Text>
      {/* Full text, never list rows: those cut long lines off, and nobody can agree to
          words they can't read. */}
      <Card style={styles.card}>
        {points.map((p) => (
          <View key={p.title} style={styles.point}>
            <Text variant="headline" role="heading" aria-level={2}>
              {p.title}
            </Text>
            <Text variant="body" color="textSecondary">
              {p.body}
            </Text>
          </View>
        ))}
      </Card>
      <Text variant="footnote" color="textSecondary">
        “Not now” keeps the rest of the app working.
      </Text>
    </DemoScreen>
  );
}

const styles = StyleSheet.create({
  footer: { gap: spacing.xs },
  card: { gap: spacing.md },
  point: { gap: spacing.xxs },
});
