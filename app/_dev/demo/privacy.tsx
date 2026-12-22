import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Button, ListRow, ListSection, Sheet, Text, useToast } from '@/components/ui';
import { useDemo } from '@/dev/demo/DemoContext';
import { DemoScreen } from '@/dev/demo/DemoScreen';
import { spacing } from '@/theme/tokens';

// Profile → Privacy and data. Withdrawing AI consent lives here (D50).
export default function Privacy() {
  const { aiConsent, setAiConsent } = useDemo();
  const toast = useToast();
  const [confirming, setConfirming] = useState(false);
  return (
    <DemoScreen title="Privacy and data">
      <ListSection
        header="AI analysis"
        footer={
          aiConsent
            ? 'Modal and Anthropic may process what you upload.'
            : 'Off. Nothing you upload is sent to Modal or Anthropic.'
        }
      >
        {aiConsent ? (
          <ListRow label="Turn off AI analysis" destructive onPress={() => setConfirming(true)} />
        ) : (
          <ListRow label="Read and allow" onPress={() => router.push('/_dev/demo/ai-consent')} />
        )}
      </ListSection>
      <Sheet visible={confirming} onClose={() => setConfirming(false)} title="Turn it off?">
        <Text color="textSecondary">
          New photos and videos stop being uploaded and analyzed. Your past results stay until you
          delete them.
        </Text>
        <View style={{ gap: spacing.xs }}>
          <Button
            label="Turn off"
            variant="destructive"
            onPress={() => {
              setAiConsent(false);
              setConfirming(false);
              toast({ message: 'AI analysis is off' });
            }}
          />
          <Button label="Cancel" variant="ghost" onPress={() => setConfirming(false)} />
        </View>
      </Sheet>
    </DemoScreen>
  );
}
