import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Card, Chip, Text, useToast } from '@/components/ui';
import { spacing } from '@/theme/tokens';

import { wrongReasons, type Moment } from '../data';
import { formatTimestamp } from '../format';
import { ChipRow } from '../Group';
import { Evidence } from './Evidence';

// One claim with its evidence: when, which limb, what was seen, and a short cue. The words come
// before the frame, so the cue is readable with little or no scrolling.
export function MomentCard({ moment }: { moment: Moment }) {
  return (
    <Card style={styles.card}>
      <View style={styles.head}>
        <Text variant="headline" style={styles.title}>
          {moment.title}
        </Text>
        <Text variant="numeric" color="textSecondary">
          {formatTimestamp(moment.at)}
        </Text>
      </View>
      <Text variant="body" color="textSecondary">
        {moment.seen}
      </Text>
      <Text variant="title3">{moment.cue}</Text>
      <Evidence moment={moment} />
      <Rating />
    </Card>
  );
}

// Thumbs up or down. Down asks one follow-up, because "wrong" alone can't be fixed.
function Rating() {
  const toast = useToast();
  const [vote, setVote] = useState<'up' | 'down' | null>(null);
  const [reason, setReason] = useState<string | null>(null);
  return (
    <View style={styles.rating}>
      <ChipRow label="Was this right?" single>
        <Chip
          label="This was right"
          single
          icon="thumbs-up-outline"
          iconSelected="thumbs-up"
          selected={vote === 'up'}
          onToggle={() => {
            setVote('up');
            setReason(null);
            toast({ message: 'Thanks for the feedback.', tone: 'success' });
          }}
        />
        <Chip
          label="This was wrong"
          single
          icon="thumbs-down-outline"
          iconSelected="thumbs-down"
          selected={vote === 'down'}
          onToggle={() => setVote('down')}
        />
      </ChipRow>
      {vote === 'down' ? (
        <>
          <Text variant="subhead" aria-live="polite">
            {reason ? 'Thanks. Noted.' : 'What was off?'}
          </Text>
          <ChipRow label="What was off?" single>
            {wrongReasons.map((r) => (
              <Chip
                key={r}
                label={r}
                single
                selected={reason === r}
                onToggle={() => setReason(r)}
              />
            ))}
          </ChipRow>
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm },
  head: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  title: { flex: 1 },
  rating: { gap: spacing.xs },
});
