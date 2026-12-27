import { useQueryClient } from '@tanstack/react-query';
import { createContext, use, useEffect, useState, type PropsWithChildren } from 'react';

import { refreshMessages } from '@/features/messages/queries';
import { supabase } from '@/lib/supabase';

const OnlineContext = createContext<ReadonlySet<string>>(new Set());

/** Keeps one live connection open: new messages come in, and we show as online. */
export function LiveProvider({ userId, children }: PropsWithChildren<{ userId: string }>) {
  const queryClient = useQueryClient();
  const [onlineIds, setOnlineIds] = useState<ReadonlySet<string>>(new Set());

  useEffect(() => {
    const messages = supabase
      .channel('new-messages')
      .on<{ conversation_id: string }>(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages' },
        ({ new: message }) => refreshMessages(queryClient, message.conversation_id),
      )
      .subscribe((status) => {
        // After a dropped connection, pick up whatever arrived in between.
        if (status === 'SUBSCRIBED') refreshMessages(queryClient);
      });

    const online = supabase.channel('online', {
      config: { private: true, presence: { key: userId } },
    });
    online
      .on('presence', { event: 'sync' }, () => {
        setOnlineIds(new Set(Object.keys(online.presenceState())));
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') online.track({});
      });

    return () => {
      supabase.removeChannel(messages);
      supabase.removeChannel(online);
    };
  }, [queryClient, userId]);

  return <OnlineContext value={onlineIds}>{children}</OnlineContext>;
}

export function useIsOnline(personId: string | null) {
  const onlineIds = use(OnlineContext);
  return !!personId && onlineIds.has(personId);
}
