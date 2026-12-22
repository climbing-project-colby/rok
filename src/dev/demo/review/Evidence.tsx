import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button, Material, Text } from '@/components/ui';
import { borderWidth, overlay, radii, spacing } from '@/theme/tokens';

import { climberCrop, type Moment } from '../data';
import { formatTimestamp } from '../format';
import { Skeleton, WallPhoto } from '../Overlays';

type View_ = 'seen' | 'ghost' | 'side';

const LIMB_NAMES = { LH: 'left hand', RH: 'right hand', LF: 'left foot', RF: 'right foot' };

// The frame a moment is based on, with the limb marked, plus two ways to compare it with the
// suggestion (a ghost on top, or side by side) so testers can tell us which helps more.
export function Evidence({ moment }: { moment: Moment }) {
  const [view, setView] = useState<View_>('seen');
  const time = formatTimestamp(moment.at);
  const limbs = moment.limbs.map((l) => LIMB_NAMES[l]).join(' and ');
  const toggle = (next: View_) => setView(view === next ? 'seen' : next);

  return (
    <View style={styles.group}>
      {view === 'side' ? (
        <View style={styles.pair}>
          <Half caption="You">
            <WallPhoto
              crop={climberCrop}
              style={styles.tall}
              label={`You at ${time}, ${limbs} highlighted`}
            >
              <Skeleton pose={moment.pose} highlight={moment.limbs} />
            </WallPhoto>
          </Half>
          <Half caption="One to try">
            <WallPhoto crop={climberCrop} style={styles.tall} label="One position to try">
              <Skeleton pose={moment.ghost} ghost />
            </WallPhoto>
          </Half>
        </View>
      ) : (
        <WallPhoto
          crop={climberCrop}
          badge={
            <Material variant="regular" style={styles.time}>
              <Text variant="numeric">{time}</Text>
            </Material>
          }
          label={
            view === 'ghost'
              ? `Video at ${time}, you in white and one position to try in blue`
              : `Video at ${time}, ${limbs} highlighted`
          }
        >
          <Skeleton pose={moment.pose} highlight={view === 'seen' ? moment.limbs : undefined} />
          {view === 'ghost' ? <Skeleton pose={moment.ghost} from={moment.pose} ghost /> : null}
        </WallPhoto>
      )}
      {view === 'ghost' ? <Legend /> : null}
      <View style={styles.actions}>
        <Button
          label={view === 'ghost' ? 'Hide ghost' : 'Show me'}
          accessibilityLabel={`${view === 'ghost' ? 'Hide the ghost' : 'Show me'}: ${moment.title}`}
          variant="secondary"
          compact
          onPress={() => toggle('ghost')}
        />
        <Button
          label={view === 'side' ? 'One frame' : 'Side by side'}
          accessibilityLabel={`${view === 'side' ? 'One frame' : 'Side by side'}: ${moment.title}`}
          variant="secondary"
          compact
          onPress={() => toggle('side')}
        />
      </View>
    </View>
  );
}

function Half({ caption, children }: { caption: string; children: React.ReactNode }) {
  return (
    <View style={styles.half}>
      {children}
      <Text variant="footnote" color="textSecondary" style={styles.caption}>
        {caption}
      </Text>
    </View>
  );
}

// The swatches use the overlay's own colors, so they match what's on the photo.
function Legend() {
  return (
    <View
      style={styles.legend}
      accessible
      aria-label="Legend: white is you, the blue ghost is one to try"
    >
      <View aria-hidden style={[styles.swatch, { backgroundColor: overlay.skeleton.color }]} />
      <Text variant="footnote" color="textSecondary">
        You
      </Text>
      <View aria-hidden style={[styles.swatch, { backgroundColor: overlay.ghost.color }]} />
      <Text variant="footnote" color="textSecondary">
        One to try
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: spacing.sm },
  pair: { flexDirection: 'row', gap: spacing.xs },
  half: { flex: 1, gap: spacing.xxs },
  tall: { aspectRatio: 3 / 4, borderRadius: radii.control },
  caption: { textAlign: 'center' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  time: {
    position: 'absolute',
    bottom: spacing.sm,
    left: spacing.sm,
    borderRadius: radii.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
  },
  legend: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  swatch: {
    width: spacing.sm,
    height: spacing.sm,
    borderRadius: radii.full,
    borderWidth: borderWidth.hairline,
    borderColor: overlay.outline,
  },
});
