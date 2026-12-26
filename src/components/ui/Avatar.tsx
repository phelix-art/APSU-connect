import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

import { usePhotoSource } from '@/hooks/usePhotoSource';
import { colors, headingFont } from '@/theme';

const TINTS = ['#E7F2EA', '#FDF1D3', '#E1ECF7', '#F1E4F1', '#FBE3DE'];

/** Always the same colour for the same person. */
function tintFor(name: string) {
  let sum = 0;
  for (const letter of name) sum += letter.charCodeAt(0);
  return TINTS[sum % TINTS.length];
}

function initials(name: string) {
  const words = name.trim().split(/\s+/);
  const last = words.length > 1 ? words[words.length - 1] : '';
  return `${words[0].charAt(0)}${last.charAt(0)}`.toUpperCase();
}

type Props = { name: string; photo: string | null; size?: number };

export function Avatar({ name, photo, size = 48 }: Props) {
  const source = usePhotoSource(photo);

  return (
    <View
      style={[
        styles.circle,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: tintFor(name) },
      ]}>
      <Text style={[styles.initials, { fontSize: size * 0.34 }]}>{initials(name)}</Text>
      {source && (
        <Image
          source={source}
          accessibilityLabel={`Photo of ${name}`}
          contentFit="cover"
          style={StyleSheet.absoluteFill}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  circle: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  initials: { color: colors.heading, fontFamily: headingFont },
});
