import { useState } from 'react';

import { ListRow, ListSection, Sheet, useToast } from '@/components/ui';

import { HeaderButton } from '../HeaderButton';

import { ConfirmBody } from './ConfirmSheet';
import { useCrew } from './CrewContext';
import { reportReasons } from './data';
import { ME, type CrewPost } from './types';

// More menu: Delete on your posts, Report and Block on everyone else's. `onGone` lets the post
// page leave once its post has disappeared.
export function PostMenu({
  post,
  authorName,
  onGone,
}: {
  post: CrewPost;
  authorName: string;
  onGone?: () => void;
}) {
  const { dispatch } = useCrew();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<'menu' | 'confirm' | 'report'>('menu');
  const mine = post.authorId === ME;
  const close = () => setOpen(false);

  const confirmTitle = mine ? 'Delete this post?' : `Block ${authorName}?`;
  return (
    <>
      <HeaderButton
        icon="ellipsis-horizontal"
        label={`More options for ${post.title} by ${authorName}`}
        onPress={() => {
          setStep('menu');
          setOpen(true);
        }}
      />
      {/* One sheet for every step: see ConfirmBody. */}
      <Sheet
        visible={open}
        onClose={close}
        title={
          step === 'confirm' ? confirmTitle : step === 'report' ? 'Why report it?' : 'Post options'
        }
      >
        {step === 'report' ? (
          <ListSection footer="Demo only: nothing is sent.">
            {reportReasons.map((reason) => (
              <ListRow
                key={reason}
                label={reason}
                onPress={() => {
                  close();
                  toast({ message: 'Demo only: nothing was sent.' });
                }}
              />
            ))}
          </ListSection>
        ) : step === 'confirm' ? (
          <ConfirmBody
            onClose={close}
            message={
              mine
                ? 'This removes the post, its chalk and its comments.'
                : "You'll stop following each other, and you won't see their profile, posts or comments. They won't see yours."
            }
            action={mine ? 'Delete' : 'Block'}
            onConfirm={() => {
              // Leave first, so the post page doesn't flash "Not available".
              onGone?.();
              dispatch(
                mine ? { type: 'deletePost', id: post.id } : { type: 'block', id: post.authorId },
              );
              toast({ message: mine ? 'Post deleted' : `${authorName} is blocked` });
            }}
          />
        ) : (
          <ListSection>
            {mine ? null : <ListRow label="Report post" onPress={() => setStep('report')} />}
            <ListRow
              label={mine ? 'Delete post' : `Block ${authorName}`}
              destructive
              onPress={() => setStep('confirm')}
            />
          </ListSection>
        )}
      </Sheet>
    </>
  );
}
