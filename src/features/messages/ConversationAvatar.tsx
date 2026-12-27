import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { MemberAvatar } from '@/features/members/MemberAvatar';
import type { Conversation } from '@/services/messageService';
import { colors } from '@/theme';

type Props = { conversation: Conversation; size?: number };

export function ConversationAvatar({ conversation, size = 48 }: Props) {
  if (conversation.type === 'direct') {
    return (
      <MemberAvatar
        id={conversation.person_id}
        name={conversation.title}
        photo={conversation.photo}
        size={size}
      />
    );
  }
  return (
    <View style={[styles.group, { width: size, height: size, borderRadius: size / 2 }]}>
      <Icon name="group" size={size * 0.5} color={colors.heading} />
    </View>
  );
}

const styles = StyleSheet.create({
  group: { alignItems: 'center', justifyContent: 'center', backgroundColor: '#FDF1D3' },
});
