import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button, Card, Chip, Icon, ListRow, ListSection, Text } from '@/components/ui';
import {
  EmptyPanel,
  ErrorPanel,
  LoadingPanel,
  LowConfidencePanel,
  StatePicker,
  useAiState,
} from '@/dev/demo/AiStates';
import { crewAllowed } from '@/dev/demo/crew/state';
import {
  climberCrop,
  climberPose,
  drill,
  moments,
  notVisible,
  reviewProblem,
  stopReasons,
  wentWell,
} from '@/dev/demo/data';
import { useDemo } from '@/dev/demo/DemoContext';
import { DemoScreen } from '@/dev/demo/DemoScreen';
import { Group } from '@/dev/demo/Group';
import { Skeleton, WallPhoto } from '@/dev/demo/Overlays';
import { MomentCard } from '@/dev/demo/review/MomentCard';
import { spacing } from '@/theme/tokens';

const stages = [
  { key: 'pose', label: 'Tracking your movement' },
  { key: 'feedback', label: 'Writing your feedback' },
] as const;

// Screen 14 (D44): one win, one main fix, one drill, with up to two more moments collapsed.
// No scores (D41). The primary action is the next attempt, not sharing.
export default function Results() {
  const [state, setState] = useAiState('ready');
  const { age, stopped, setStopped, setFocus } = useDemo();
  const retake = () => router.replace('/_dev/demo/capture?mode=video');
  // Asked before the feedback (D43), so the feedback can't steer the answer.
  const asking = state === 'ready' && stopped === null;
  const reviewing = state === 'ready' && stopped !== null;
  const filmNext = () => {
    setFocus({ problem: reviewProblem, cue: moments[0].cue });
    retake();
  };

  return (
    <DemoScreen
      title="Your climb"
      subtitle={reviewProblem}
      headerRight={<StatePicker value={state} onChange={setState} />}
      footer={reviewing ? <Button label="Film the next go" onPress={filmNext} /> : undefined}
    >
      {state === 'loading' ? (
        <LoadingPanel stages={stages} hint="Almost there." onDone={() => setState('ready')} />
      ) : null}
      {state === 'low' ? (
        <LowConfidencePanel
          message="We could not see this clearly: we lost track of you halfway up. Film from further back so your whole body stays in frame."
          primary={{ label: 'Film again', onPress: retake }}
          secondary={{ label: 'See partial feedback', onPress: () => setState('ready') }}
        />
      ) : null}
      {state === 'error' ? (
        <ErrorPanel
          message="We couldn't finish this review. It won't count against anything; try again in a moment."
          onRetry={() => setState('loading')}
        />
      ) : null}
      {state === 'empty' ? (
        <EmptyPanel
          icon="videocam-off-outline"
          title="No climber found"
          message="We couldn't spot anyone climbing in this video. Make sure you're in frame from the first move."
          action={{ label: 'Film again', onPress: retake }}
        />
      ) : null}
      {asking ? <StoppedQuestion onAnswer={setStopped} /> : null}
      {reviewing ? (
        <>
          <Review />
          <View style={styles.after}>
            {/* Chalky hands mis-tap, so the answer can be changed. */}
            <Button
              label={stopped === SKIPPED ? 'Say what stopped you' : `You said: ${stopped}. Change`}
              variant="ghost"
              onPress={() => setStopped(null)}
            />
            {/* Opens New post with the clip, title, gym and grade. Nothing is shared until they tap Share. */}
            {crewAllowed(age) ? (
              <Button
                label="Share this climb"
                variant="secondary"
                onPress={() => router.push('/_dev/demo/crew/new?from=review')}
              />
            ) : null}
          </View>
        </>
      ) : null}
    </DemoScreen>
  );
}

const SKIPPED = 'skipped';

function StoppedQuestion({ onAnswer }: { onAnswer: (answer: string) => void }) {
  return (
    <Group title="What stopped you?" note="One tap. It helps us read your pauses.">
      <View style={styles.reasons} role="group" aria-label="What stopped you?">
        {stopReasons.map((r) => (
          <Button key={r} label={r} variant="secondary" onPress={() => onAnswer(r)} />
        ))}
      </View>
      <Button label="Skip" variant="ghost" onPress={() => onAnswer(SKIPPED)} />
    </Group>
  );
}

function Review() {
  const [skeleton, setSkeleton] = useState(true);
  const [more, setMore] = useState(false);
  const [main, ...extra] = moments;

  return (
    <>
      <View style={styles.videoGroup}>
        <WallPhoto
          crop={climberCrop}
          label={`Your climbing video${skeleton ? ' with your movement drawn on it' : ''}`}
        >
          {skeleton ? <Skeleton pose={climberPose} /> : null}
        </WallPhoto>
        <View style={styles.videoBar}>
          <Chip label="Skeleton" selected={skeleton} onToggle={setSkeleton} />
        </View>
      </View>

      {/* Positive first: coaching that's only criticism makes people quit. */}
      <Group title="What went well">
        <Card>
          <Text variant="body">{wentWell}</Text>
        </Card>
      </Group>

      <Group title="Try this next">
        <MomentCard moment={main} />
      </Group>

      <Group title="Drill">
        <Card style={styles.card}>
          <Text variant="headline">{drill.title}</Text>
          <Text variant="body" color="textSecondary">
            {drill.detail}
          </Text>
        </Card>
      </Group>

      <View style={styles.notVisible}>
        <Icon name="eye-off-outline" size="sm" />
        <Text variant="subhead" color="textSecondary" style={styles.notVisibleText}>
          {notVisible}
        </Text>
      </View>

      <ListSection>
        <ListRow
          label="More from this climb"
          detail={`${extra.length} more moments`}
          expanded={more}
          onPress={() => setMore(!more)}
        />
      </ListSection>
      {more ? extra.map((m) => <MomentCard key={m.id} moment={m} />) : null}
    </>
  );
}

const styles = StyleSheet.create({
  videoGroup: { gap: spacing.sm },
  videoBar: { flexDirection: 'row' },
  card: { gap: spacing.xs },
  reasons: { gap: spacing.xs },
  notVisible: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' },
  notVisibleText: { flex: 1 },
  after: { gap: spacing.xs },
});
