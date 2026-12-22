import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button, Card, Text } from '@/components/ui';
import { EmptyPanel, ErrorPanel, StatePicker, useAiState } from '@/dev/demo/AiStates';
import { CrewButton } from '@/dev/demo/crew/CrewButton';
import { useCrew, useFindClimber } from '@/dev/demo/crew/CrewContext';
import { CrewGate } from '@/dev/demo/crew/CrewGate';
import { readySession } from '@/dev/demo/crew/data';
import { PostCard } from '@/dev/demo/crew/PostCard';
import { feedFor, groupFeed } from '@/dev/demo/crew/state';
import type { CrewPost } from '@/dev/demo/crew/types';
import { DemoScreen } from '@/dev/demo/DemoScreen';
import { spacing } from '@/theme/tokens';

// Crew tab (decisions S1, D25; demo only): sessions from you and the climbers who approved you.
// Just the feed: your crew and follow requests sit behind the people button in the header.
export default function CrewTab() {
  return (
    <CrewGate tab>
      <Feed />
    </CrewGate>
  );
}

function Feed() {
  const { state, dispatch } = useCrew();
  const [preview, setPreview] = useAiState('ready');
  const posts = preview === 'empty' ? [] : feedFor(state);
  const findClimbers = () => router.push('/_dev/demo/crew/people');

  return (
    <DemoScreen
      title="Crew"
      back={false}
      tabBarInset
      titleAction={
        <Button
          label="Log"
          icon="add"
          compact
          accessibilityLabel="Log a session"
          onPress={() => router.push('/_dev/demo/crew/new')}
        />
      }
      headerRight={
        <View style={styles.header}>
          <CrewButton />
          <StatePicker value={preview} onChange={setPreview} states={['ready', 'empty', 'error']} />
        </View>
      }
    >
      {/* A ready draft for a logged session. Two taps to post, and nothing posts by itself. */}
      {state.sessionOffer && preview !== 'error' ? (
        <Card style={styles.offer}>
          <Text variant="headline" role="heading" aria-level={2}>
            Your session is ready to share
          </Text>
          <Text variant="subhead" color="textSecondary">
            {readySession.climbs.length} climbs at {readySession.gym}. Only you can see it until you
            share.
          </Text>
          <Button
            label="Share it"
            onPress={() => router.push('/_dev/demo/crew/new?from=session')}
          />
          <Button
            label="Not now"
            variant="ghost"
            onPress={() => dispatch({ type: 'dismissOffer' })}
          />
        </Card>
      ) : null}

      {preview === 'error' ? (
        <ErrorPanel
          message="We couldn't load your crew's sessions. Check your connection and try again."
          onRetry={() => setPreview('ready')}
        />
      ) : posts.length ? (
        <>
          {groupFeed(posts).map((group) => (
            <DayGroup key={group[0].id} posts={group} />
          ))}
          <Text variant="subhead" color="textSecondary" style={styles.end}>
            You’re all caught up
          </Text>
        </>
      ) : (
        <EmptyPanel
          icon="people-outline"
          title="No sessions yet"
          message="Log your next session, or follow friends to see theirs once they approve you."
          action={{ label: 'Find climbers', onPress: findClimbers }}
        />
      )}
    </DemoScreen>
  );
}

function DayGroup({ posts: [first, ...rest] }: { posts: CrewPost[] }) {
  const [open, setOpen] = useState(false);
  const author = useFindClimber()(first.authorId);
  return (
    <>
      <PostCard post={first} />
      {open ? rest.map((post) => <PostCard key={post.id} post={post} />) : null}
      {rest.length ? (
        <Button
          variant="ghost"
          label={open ? 'Show less' : `${rest.length} more from ${author?.name ?? 'them'} that day`}
          onPress={() => setOpen(!open)}
        />
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  offer: { gap: spacing.sm },
  end: { textAlign: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
});
