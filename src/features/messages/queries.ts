import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query';
import { useRouter } from 'expo-router';

import {
  getConversation,
  getConversations,
  getMessages,
  markConversationRead,
  MESSAGES_PER_PAGE,
  openConversation,
  sendMessage,
} from '@/services/messageService';

const CONVERSATIONS_KEY = 'conversations';
const MESSAGES_KEY = 'messages';

// Live updates normally arrive at once. This catches any that a weak connection dropped.
const BACKUP_REFRESH_MS = 20_000;

export function useConversations() {
  return useQuery({
    queryKey: [CONVERSATIONS_KEY],
    queryFn: getConversations,
    refetchInterval: 3 * BACKUP_REFRESH_MS,
  });
}

export function useConversation(id: string) {
  return useQuery({ queryKey: [CONVERSATIONS_KEY, id], queryFn: () => getConversation(id) });
}

export function useMessages(conversationId: string) {
  return useInfiniteQuery({
    queryKey: [MESSAGES_KEY, conversationId],
    queryFn: ({ pageParam }) => getMessages(conversationId, pageParam),
    initialPageParam: null as string | null,
    getNextPageParam: (page) =>
      page.length === MESSAGES_PER_PAGE ? page[page.length - 1].created_at : undefined,
    refetchInterval: BACKUP_REFRESH_MS,
  });
}

/** Refreshes one chat, or all of them, and the unread counts. */
export function refreshMessages(queryClient: QueryClient, conversationId?: string) {
  return Promise.all([
    queryClient.invalidateQueries({
      queryKey: conversationId ? [MESSAGES_KEY, conversationId] : [MESSAGES_KEY],
    }),
    queryClient.invalidateQueries({ queryKey: [CONVERSATIONS_KEY] }),
  ]);
}

export function useSendMessage(conversationId: string, senderId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: string) => sendMessage(conversationId, senderId, body),
    onSettled: () => refreshMessages(queryClient, conversationId),
  });
}

export function useMarkRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: markConversationRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [CONVERSATIONS_KEY] }),
  });
}

/** Opens the chat with a connection, for any "Message" button. */
export function useOpenChat() {
  const router = useRouter();
  return useMutation({
    mutationFn: openConversation,
    onSuccess: (id) => router.push(`/messages/${id}`),
  });
}
