import { useIsFocused, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { KeyboardAvoidingView, useKeyboardState } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TopBar } from '@/components/layout/TopBar';
import { ErrorMessage } from '@/components/ui/ErrorMessage';
import { IconButton } from '@/components/ui/IconButton';
import { QueryState } from '@/components/ui/QueryState';
import { useAuth } from '@/features/auth/AuthContext';
import { ConversationAvatar } from '@/features/messages/ConversationAvatar';
import { useIsOnline } from '@/features/messages/LiveContext';
import {
  useConversation,
  useMarkRead,
  useMessages,
  useSendMessage,
} from '@/features/messages/queries';
import { NextSessionCard } from '@/features/sessions/NextSessionCard';
import { errorMessage } from '@/services/errors';
import type { Conversation, Message } from '@/services/messageService';
import { colors } from '@/theme';
import { phoneDay, phoneTime } from '@/utils/dates';

export default function ChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { session } = useAuth();
  const myId = session?.user.id ?? '';
  const conversation = useConversation(id);
  const messages = useMessages(id);
  const items = messages.data?.pages.flat() ?? [];

  // Reading a chat clears its unread count, also for messages that arrive while it is open.
  const isFocused = useIsFocused();
  const { mutate: markRead } = useMarkRead();
  const newestId = items[0]?.id;
  useEffect(() => {
    if (isFocused && newestId) markRead(id);
  }, [id, isFocused, newestId, markRead]);

  if (!conversation.data) {
    return (
      <View style={styles.screen}>
        <TopBar title="Chat" />
        <QueryState query={conversation} empty="This chat is not available." />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <ChatHeader conversation={conversation.data} />
      <KeyboardAvoidingView behavior="padding" style={styles.fill}>
        {items.length > 0 ? (
          <FlatList
            inverted
            data={items}
            keyExtractor={(message) => message.id}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.messages}
            onEndReached={() => {
              if (messages.hasNextPage && !messages.isFetchingNextPage) messages.fetchNextPage();
            }}
            renderItem={({ item, index }) => (
              <Bubble
                message={item}
                previous={items[index + 1]}
                isMine={item.sender_id === myId}
                isGroup={conversation.data?.type === 'group'}
              />
            )}
            ListFooterComponent={
              messages.isFetchingNextPage ? <ActivityIndicator color={colors.green} /> : undefined
            }
          />
        ) : (
          <View style={styles.fill}>
            <QueryState query={messages} empty="No messages yet. Say hello!" />
          </View>
        )}
        {conversation.data.person_id && (
          <NextSessionCard personId={conversation.data.person_id} />
        )}
        <MessageInput conversation={conversation.data} myId={myId} />
      </KeyboardAvoidingView>
    </View>
  );
}

function ChatHeader({ conversation }: { conversation: Conversation }) {
  const router = useRouter();
  const isOnline = useIsOnline(conversation.person_id);
  const subtitle = [isOnline && 'Online', conversation.subtitle].filter(Boolean).join(' · ');

  return (
    <TopBar>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          conversation.person_id ? `Open ${conversation.title}'s profile` : conversation.title
        }
        disabled={!conversation.person_id}
        onPress={() => router.push(`/people/${conversation.person_id}`)}
        style={styles.header}>
        <ConversationAvatar conversation={conversation} size={42} />
        <View style={styles.headerText}>
          <Text numberOfLines={1} style={styles.title}>
            {conversation.title}
          </Text>
          <Text numberOfLines={1} style={styles.subtitle}>
            {subtitle}
          </Text>
        </View>
      </Pressable>
    </TopBar>
  );
}

type BubbleProps = {
  message: Message;
  /** The one before it in time. */
  previous?: Message;
  isMine: boolean;
  isGroup: boolean;
};

function Bubble({ message, previous, isMine, isGroup }: BubbleProps) {
  const day = phoneDay(message.created_at);
  const isNewDay = !previous || phoneDay(previous.created_at) !== day;
  const isNewSender = isNewDay || previous?.sender_id !== message.sender_id;

  return (
    <View>
      {isNewDay && <Text style={styles.day}>{day}</Text>}
      {isGroup && !isMine && isNewSender && (
        <Text style={styles.sender}>{message.sender?.full_name ?? 'Former member'}</Text>
      )}
      <View style={[styles.bubble, isMine ? styles.mine : styles.theirs]}>
        <Text selectable style={[styles.body, isMine && styles.mineText]}>
          {message.body}
        </Text>
        <Text style={[styles.time, isMine && styles.mineTime]}>
          {phoneTime(message.created_at)}
        </Text>
      </View>
    </View>
  );
}

function MessageInput({ conversation, myId }: { conversation: Conversation; myId: string }) {
  const insets = useSafeAreaInsets();
  // The keyboard covers the phone's own bottom bar, so no space is needed for it.
  const isTyping = useKeyboardState((keyboard) => keyboard.isVisible);
  const [text, setText] = useState('');
  const send = useSendMessage(conversation.id, myId);
  const body = text.trim();

  if (!conversation.can_write) {
    return (
      <View style={[styles.inputArea, { paddingBottom: insets.bottom + 14 }]}>
        <Text style={styles.closed}>You can only message people you are connected with.</Text>
      </View>
    );
  }

  const submit = () => {
    if (!body || send.isPending) return;
    setText('');
    // Put the words back if they did not go, unless something new is being written.
    send.mutate(body, { onError: () => setText((current) => current || body) });
  };

  return (
    <View style={[styles.inputArea, { paddingBottom: (isTyping ? 0 : insets.bottom) + 10 }]}>
      {send.error && <ErrorMessage>{errorMessage(send.error)}</ErrorMessage>}
      <View style={styles.inputRow}>
        <TextInput
          accessibilityLabel="Write a message"
          placeholder="Write a message"
          placeholderTextColor={colors.textMuted}
          value={text}
          onChangeText={setText}
          maxLength={2000}
          multiline
          style={styles.input}
        />
        <IconButton
          icon="send"
          label="Send"
          loading={send.isPending}
          disabled={!body}
          onPress={submit}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  fill: { flex: 1 },
  header: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  headerText: { flex: 1 },
  title: { color: colors.onGreen, fontSize: 16, fontWeight: '600' },
  subtitle: { color: colors.onGreenMuted, fontSize: 12 },
  messages: { gap: 8, padding: 16 },
  day: { paddingVertical: 8, color: colors.textMuted, fontSize: 12, textAlign: 'center' },
  sender: { marginBottom: 4, marginLeft: 6, color: colors.textMuted, fontSize: 12 },
  bubble: { maxWidth: '80%', paddingHorizontal: 14, paddingVertical: 9, borderRadius: 16 },
  theirs: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: colors.borderSoft,
    borderBottomLeftRadius: 4,
    backgroundColor: colors.background,
  },
  mine: { alignSelf: 'flex-end', borderBottomRightRadius: 4, backgroundColor: colors.green },
  body: { color: colors.text, fontSize: 15, lineHeight: 21 },
  mineText: { color: colors.onGreen },
  time: { alignSelf: 'flex-end', marginTop: 2, color: colors.textMuted, fontSize: 10 },
  mineTime: { color: colors.onGreenMuted },
  inputArea: {
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.borderSoft,
    backgroundColor: colors.background,
  },
  inputRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 10 },
  input: {
    flex: 1,
    minWidth: 0,
    minHeight: 48,
    maxHeight: 120,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    color: colors.text,
    fontSize: 15,
    outlineStyle: 'solid',
    outlineWidth: 0,
  },
  closed: { color: colors.textMuted, fontSize: 14, textAlign: 'center' },
});
