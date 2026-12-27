import { useRouter } from 'expo-router';

import { Button } from '@/components/ui/Button';
import { useConnectionAction } from '@/features/members/queries';
import type { MemberCard } from '@/services/memberService';

/** The small button on a person's card. It opens their profile once there is nothing to ask. */
export function ConnectButton({ member }: { member: MemberCard }) {
  const router = useRouter();
  const action = useConnectionAction(member.id);

  if (member.connection === 'none') {
    return (
      <Button
        compact
        title="Connect"
        loading={action.isPending}
        onPress={() => action.mutate({ type: 'connect' })}
      />
    );
  }

  const titles = {
    sent: 'Pending',
    received: 'Respond',
    connected: 'Connected',
    declined: 'Declined',
  };
  return (
    <Button
      compact
      variant="outline"
      title={titles[member.connection]}
      onPress={() => router.push(`/people/${member.id}`)}
    />
  );
}
