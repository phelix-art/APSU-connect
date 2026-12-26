import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import { useAuth } from '@/features/auth/AuthContext';
import {
  getNetwork,
  removeConnection,
  respondToRequest,
  sendRequest,
  type NetworkList,
} from '@/services/connectionService';
import {
  getDiscoverFilters,
  getMember,
  getSuggestedMembers,
  PAGE_SIZE,
  searchMembers,
  type MemberSearch,
} from '@/services/memberService';

// Every list of people shows connection buttons, so they all start with this key
// and refresh together when a connection or a profile changes.
export const MEMBERS_KEY = 'members';

export function useMemberSearch(search: MemberSearch) {
  return useInfiniteQuery({
    queryKey: [MEMBERS_KEY, 'search', search],
    queryFn: ({ pageParam }) => searchMembers(search, pageParam),
    initialPageParam: 0,
    getNextPageParam: (lastPage, _pages, lastOffset) =>
      lastPage.length === PAGE_SIZE ? lastOffset + PAGE_SIZE : undefined,
    placeholderData: keepPreviousData,
  });
}

export function useDiscoverFilters() {
  return useQuery({ queryKey: [MEMBERS_KEY, 'filters'], queryFn: getDiscoverFilters });
}

export function useSuggestedMembers() {
  return useQuery({ queryKey: [MEMBERS_KEY, 'suggested'], queryFn: getSuggestedMembers });
}

export function useNetwork(list: NetworkList) {
  return useQuery({ queryKey: [MEMBERS_KEY, 'network', list], queryFn: () => getNetwork(list) });
}

export function useMember(id: string) {
  return useQuery({ queryKey: [MEMBERS_KEY, 'detail', id], queryFn: () => getMember(id) });
}

export function useMyProfile() {
  const { session } = useAuth();
  const id = session?.user.id ?? '';
  return useQuery({
    queryKey: [MEMBERS_KEY, 'detail', id],
    queryFn: () => getMember(id),
    enabled: !!id,
  });
}

type ConnectionAction =
  | { type: 'connect'; message?: string }
  | { type: 'accept' }
  | { type: 'decline' }
  | { type: 'remove' };

export function useConnectionAction(personId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (action: ConnectionAction) => {
      switch (action.type) {
        case 'connect':
          return sendRequest(personId, action.message);
        case 'accept':
          return respondToRequest(personId, true);
        case 'decline':
          return respondToRequest(personId, false);
        case 'remove':
          return removeConnection(personId);
      }
    },
    // Also after a failure: the other person may have changed something first.
    onSettled: () => queryClient.invalidateQueries({ queryKey: [MEMBERS_KEY] }),
  });
}
