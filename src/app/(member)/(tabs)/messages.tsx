import { Link, useRouter } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { TabHeader } from '@/components/layout/TabHeader';
import { Chip } from '@/components/ui/Chip';
import { IconButton } from '@/components/ui/IconButton';
import { QueryState } from '@/components/ui/QueryState';
import { SearchField } from '@/components/ui/SearchField';
import { ConversationAvatar } from '@/features/messages/ConversationAvatar';
import { useConversations } from '@/features/messages/queries';
import type { Conversation } from '@/services/messageService';
import { colors, headingFont } from '@/theme';
import { phoneDay, phoneTime } from '@/utils/dates';

const FILTERS = ['All', 'Unread', 'Groups'] as const;

const EMPTY = {
  All: 'No conversations match that search.',
  Unread: 'You have read everything.',
  Groups: 'No group chats match that search.',
};

export default function MessagesScreen() {
  const router = useRouter();
  const [text, setText] = useState('');
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All');
  const conversations = useConversations();

  const search = text.trim().toLowerCase();
  const shown = (conversations.data ?? []).filter(
    (item) =>
      item.title.toLowerCase().includes(search) &&
      (filter === 'All' ||
        (filter === 'Unread' && item.unread_count > 0) ||
        (filter === 'Groups' && item.type === 'group')),
  );

  return (
    <View style={styles.screen}>
      <FlatList
        data={shown}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
        refreshing={conversations.isRefetching}
        onRefresh={conversations.refetch}
        ListHeaderComponent={
          <View style={styles.header}>
            <TabHeader
              title="Messages"
              right={
                <IconButton
                  icon="edit"
                  label="New message"
                  onPress={() => router.push('/messages/new')}
                />
              }
            />
            <SearchField
              placeholder="Search conversations"
              value={text}
              onChangeText={setText}
            />
            <View style={styles.filters}>
              {FILTERS.map((name) => (
                <Chip
                  key={name}
                  label={name}
                  selected={name === filter}
                  onPress={() => setFilter(name)}
                />
              ))}
            </View>
          </View>
        }
        renderItem={({ item, index }) => (
          <ConversationRow
            conversation={item}
            isFirst={index === 0}
            isLast={index === shown.length - 1}
          />
        )}
        ListEmptyComponent={<QueryState query={conversations} empty={EMPTY[filter]} />}
      />
    </View>
  );
}

type RowProps = { conversation: Conversation; isFirst: boolean; isLast: boolean };

function ConversationRow({ conversation, isFirst, isLast }: RowProps) {
  const { last_message_at: at, unread_count: unread } = conversation;
  const day = at && phoneDay(at);
  // In a direct chat, only my own messages need a name in front.
  const showSender = conversation.type === 'group' || conversation.last_sender === 'You';
  const preview = conversation.last_message
    ? `${showSender && conversation.last_sender ? `${conversation.last_sender}: ` : ''}${conversation.last_message}`
    : 'Say hello to your year group';

  return (
    <Link href={`/messages/${conversation.id}`} asChild>
      <Pressable
        accessibilityRole="link"
        style={StyleSheet.flatten([
          styles.row,
          isFirst && styles.firstRow,
          isLast && styles.lastRow,
        ])}>
        <ConversationAvatar conversation={conversation} />
        <View style={styles.text}>
          <Text numberOfLines={1} style={styles.title}>
            {conversation.title}
          </Text>
          <Text numberOfLines={1} style={[styles.preview, unread > 0 && styles.unreadPreview]}>
            {preview}
          </Text>
        </View>
        <View style={styles.side}>
          {at && (
            <Text style={[styles.time, unread > 0 && styles.unreadTime]}>
              {day === 'Today' ? phoneTime(at) : day}
            </Text>
          )}
          {unread > 0 && (
            <View style={styles.badge}>
              <Text accessibilityLabel={`${unread} unread`} style={styles.badgeText}>
                {unread > 99 ? '99+' : unread}
              </Text>
            </View>
          )}
        </View>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  content: { paddingHorizontal: 20, paddingBottom: 20 },
  header: { paddingBottom: 14 },
  filters: { flexDirection: 'row', gap: 8, paddingTop: 12 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderColor: colors.borderSoft,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderBottomWidth: 1,
    backgroundColor: colors.background,
  },
  firstRow: { borderTopWidth: 1, borderTopLeftRadius: 18, borderTopRightRadius: 18 },
  lastRow: { borderBottomLeftRadius: 18, borderBottomRightRadius: 18 },
  text: { flex: 1, minWidth: 0, gap: 3 },
  title: { color: colors.text, fontSize: 16, fontWeight: '600' },
  preview: { color: colors.textMuted, fontSize: 13 },
  unreadPreview: { color: colors.text },
  side: { alignItems: 'flex-end', gap: 6 },
  time: { color: colors.textMuted, fontSize: 12 },
  unreadTime: { color: colors.heading, fontWeight: '600' },
  badge: {
    minWidth: 26,
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    backgroundColor: colors.green,
  },
  badgeText: { color: colors.onGreen, fontFamily: headingFont, fontSize: 12 },
});
