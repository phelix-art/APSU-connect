import { useAuth } from '@/features/auth/AuthContext';
import { photoUrl } from '@/services/photoService';

/** Photos are private, so each request carries the member's login. */
export function usePhotoSource(path: string | null) {
  const { session } = useAuth();
  if (!path || !session) return null;
  return {
    uri: photoUrl(path),
    headers: { Authorization: `Bearer ${session.access_token}` },
    // The login changes every hour. Without this, every photo would download again.
    cacheKey: path,
  };
}
