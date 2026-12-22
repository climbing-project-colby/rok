import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import {
  Icon,
  ListRow,
  ListSection,
  PanelLayer,
  PressableScale,
  Text,
  type IconName,
} from '@/components/ui';
import { EmptyPanel, StatePicker, useAiState } from '@/dev/demo/AiStates';
import { climbLog, weeklyGoal } from '@/dev/demo/data';
import { useDemo } from '@/dev/demo/DemoContext';
import { DemoScreen } from '@/dev/demo/DemoScreen';
import { FocusCard } from '@/dev/demo/FocusCard';
import { sampleToday } from '@/dev/demo/format';
import { ClimbsTile, HardestTile } from '@/dev/demo/HomeTiles';
import { endPause, streakOf } from '@/dev/demo/streak';
import { StreakCard } from '@/dev/demo/StreakCard';
import { weekOf } from '@/dev/demo/week';
import { radii, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

// Home tab (screen 15), alpine sky (D33). It answers "What do I work on next?" first, then this
// week, where you stand, and the two cameras. History lives on Profile.
export default function Home() {
  const [state, setState] = useAiState('ready');
  const empty = state === 'empty';
  const { profile, pauses, setPauses } = useDemo();
  const today = sampleToday();
  // A new climber sees their empty week, but not a row of zeros.
  const log = empty ? [] : climbLog;
  const week = weekOf(today, log);

  return (
    <DemoScreen
      title={profile.name ? `Hey ${profile.name}` : 'Hey there'}
      systemTitle
      back={false}
      tabBarInset
      arrival
      headerRight={<StatePicker value={state} onChange={setState} states={['ready', 'empty']} />}
    >
      {empty ? (
        <EmptyPanel
          icon="images-outline"
          title="Your first wall goes here"
          message="Photograph a problem for suggested beta, or film an attempt for feedback."
          action={{ label: 'Open the camera', onPress: () => router.push('/_dev/demo/capture') }}
        />
      ) : (
        <FocusCard />
      )}

      <StreakCard
        streak={streakOf(log, today, pauses)}
        week={week}
        goal={weeklyGoal}
        onPause={(weeks) => setPauses([...pauses, { from: today, weeks }])}
        onResume={() => setPauses(endPause(pauses, today))}
      />

      {profile.typeDone ? null : <TypeOffer />}

      {empty ? null : (
        <>
          <View style={styles.tiles}>
            {profile.grade ? <HardestTile grade={profile.grade} /> : null}
            <ClimbsTile week={week} />
          </View>

          <View style={styles.tiles}>
            <Shortcut
              icon="scan-outline"
              title="Read a route"
              note="Photo → suggested beta"
              onPress={() => router.push('/_dev/demo/capture?mode=photo')}
            />
            <Shortcut
              icon="videocam-outline"
              title="Review a climb"
              note="Video → one thing to try"
              onPress={() => router.push('/_dev/demo/capture?mode=video')}
            />
          </View>
        </>
      )}
    </DemoScreen>
  );
}

// The optional second part of onboarding (D56), offered until it's done.
function TypeOffer() {
  return (
    <ListSection footer="Optional: a few questions about how you climb.">
      <ListRow
        label="Find your climber type"
        link="internal"
        onPress={() => router.push('/_dev/demo/onboarding?part=type')}
      />
    </ListSection>
  );
}

// The two cameras. Solid panels like every Home tile, with the brand blue on the icon only:
// the old indigo and teal faces were colors nothing else in the app used.
function Shortcut({
  icon,
  title,
  note,
  onPress,
}: {
  icon: IconName;
  title: string;
  note: string;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={`${title}: ${note}`}
      onPress={onPress}
      style={styles.shortcut}
    >
      <PanelLayer />
      <View style={[styles.shortcutIcon, { backgroundColor: colors.accent }]}>
        <Icon name={icon} size="lg" color={colors.onAccent} />
      </View>
      <View style={styles.shortcutText}>
        <Text variant="headline">{title}</Text>
        <Text variant="footnote" color="textSecondary">
          {note}
        </Text>
      </View>
    </PressableScale>
  );
}

const SHORTCUT_ICON = 44; // the icon square on a shortcut tile

const styles = StyleSheet.create({
  tiles: { flexDirection: 'row', gap: spacing.sm },
  shortcut: {
    flex: 1,
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radii.card,
    borderCurve: 'continuous',
  },
  shortcutIcon: {
    width: SHORTCUT_ICON,
    height: SHORTCUT_ICON,
    borderRadius: radii.control,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shortcutText: { gap: spacing.xxs },
});
