import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { TopBar } from '@/components/layout/TopBar';
import { ErrorMessage } from '@/components/ui/ErrorMessage';
import { QueryState } from '@/components/ui/QueryState';
import { SearchField } from '@/components/ui/SearchField';
import { MemberAvatar } from '@/features/members/MemberAvatar';
import { memberSubtitle } from '@/features/members/PersonRow';
import { useNetwork } from '@/features/members/queries';
import { useOpenChat } from '@/features/messages/queries';
import { errorMessage } from '@/services/errors';
import { colors } from '@/theme';

export default function NewMessageScreen() {
  const [text, setText] = useState('');
  const connections = useNetwork('connections');
  const openChat = useOpenChat();

  const search = text.trim().toLowerCase();
  const people = (connections.data ?? []).filter((member) =>
    member.full_name.toLowerCase().includes(search),
  );

  return (
    <View style={styles.screen}>
      <TopBar title="New message" />
      <FlatList
        data={people}
        keyExtractor={(member) => member.id}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <View style={styles.header}>
            <SearchField placeholder="Search your connections" value={text} onChangeText={setText} />
            {openChat.error && <ErrorMessage>{errorMessage(openChat.error)}</ErrorMessage>}
          </View>
        }
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Message ${item.full_name}`}
            disabled={openChat.isPending}
            onPress={() => openChat.mutate(item.id)}
            style={({ pressed }) => [styles.person, pressed && styles.pressed]}>
            <MemberAvatar id={item.id} name={item.full_name} photo={item.avatar_url} />
            <View style={styles.text}>
              <Text numberOfLines={1} style={styles.name}>
                {item.full_name}
              </Text>
              <Text numberOfLines={1} style={styles.detail}>
                {memberSubtitle(item)}
              </Text>
            </View>
          </Pressable>
        )}
        ListEmptyComponent={
          <QueryState
            query={connections}
            empty={
              search ? 'No connection has that name.' : 'You can message people once you are connected.'
            }
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20 },
  header: { gap: 12, paddingBottom: 12 },
  person: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 8,
    paddingVertical: 10,
    borderRadius: 14,
  },
  pressed: { backgroundColor: colors.tint },
  text: { flex: 1, minWidth: 0, gap: 2 },
  name: { color: colors.text, fontSize: 16, fontWeight: '600' },
  detail: { color: colors.textMuted, fontSize: 13 },
});
