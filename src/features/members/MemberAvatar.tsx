import { StyleSheet, View } from 'react-native';

import { Avatar } from '@/components/ui/Avatar';
import { useIsOnline } from '@/features/messages/LiveContext';
import { colors } from '@/theme';

type Props = { id: string | null; name: string; photo: string | null; size?: number };

/** A member's picture, with a green dot while they have the app open. */
export function MemberAvatar({ id, name, photo, size = 48 }: Props) {
  const isOnline = useIsOnline(id);
  return (
    <View>
      <Avatar name={name} photo={photo} size={size} />
      {isOnline && <View accessibilityLabel="Online" style={styles.dot} />}
    </View>
  );
}

const styles = StyleSheet.create({
  dot: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: colors.background,
    backgroundColor: '#2E9E5B',
  },
});
