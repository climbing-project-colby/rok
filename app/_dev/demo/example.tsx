import { router } from 'expo-router';
import { StyleSheet } from 'react-native';

import { BetaDots } from '@/components/overlay/BetaDots';
import { Button, Card, Text } from '@/components/ui';
import { moments, sequences, WALL_ASPECT, wentWell } from '@/dev/demo/data';
import { DemoScreen } from '@/dev/demo/DemoScreen';
import { Group } from '@/dev/demo/Group';
import { WallPhoto } from '@/dev/demo/Overlays';
import { Evidence } from '@/dev/demo/review/Evidence';
import { spacing } from '@/theme/tokens';

// What Rok does, before any account or upload (D56). Both halves are labelled as examples.
export default function Example() {
  const route = sequences[0];
  const moment = moments[0];
  return (
    <DemoScreen
      title="An example"
      subtitle="A sample climb, not yours"
      footer={<Button label="Get started" onPress={() => router.push('/_dev/demo/sign-in')} />}
    >
      <Group title="Example: suggested beta" note="Numbers show the order of hands and feet.">
        <WallPhoto
          label={`Example route with suggested beta in ${route.moves.length} numbered moves`}
        >
          <BetaDots moves={route.moves} imageAspect={WALL_ASPECT} />
        </WallPhoto>
        <Card style={styles.card}>
          {route.moves.slice(0, 3).map((m) => (
            <Text key={m.n} variant="subhead">
              {m.n}. {m.tip}
            </Text>
          ))}
        </Card>
      </Group>

      <Group title="Example: climb review" note="One thing that went well, and one to try.">
        <Card style={styles.card}>
          <Text variant="footnote" color="textSecondary">
            What went well
          </Text>
          <Text variant="body">{wentWell}</Text>
        </Card>
        <Card style={styles.card}>
          <Text variant="footnote" color="textSecondary">
            Try this next
          </Text>
          <Text variant="body" color="textSecondary">
            {moment.seen}
          </Text>
          <Text variant="title3">{moment.cue}</Text>
          <Evidence moment={moment} />
        </Card>
      </Group>
    </DemoScreen>
  );
}

const styles = StyleSheet.create({ card: { gap: spacing.xs } });
