import { useAuth } from '@/features/auth/AuthContext';
import { photoUrl, type PhotoBucket } from '@/services/photoService';

/** Photos are private, so each request carries the member's login. */
export function usePhotoSource(path: string | null, bucket: PhotoBucket = 'avatars') {
  const { session } = useAuth();
  if (!path || !session) return null;
  return {
    uri: photoUrl(bucket, path),
    headers: { Authorization: `Bearer ${session.access_token}` },
    // The login changes every hour. Without this, every photo would download again.
    cacheKey: path,
  };
}
