import { Image } from 'expo-image';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { Tag } from '@/components/ui/Tag';
import { MemberAvatar } from '@/features/members/MemberAvatar';
import { memberSubtitle } from '@/features/members/PersonRow';
import { usePhotoSource } from '@/hooks/usePhotoSource';
import type { Member } from '@/services/memberService';
import { colors, headingFont } from '@/theme';

const AVATAR_SIZE = 100;

/** Swipeable photos, with the profile picture and name below. */
export function ProfileHeader({ member }: { member: Member }) {
  const { width } = useWindowDimensions();
  const [page, setPage] = useState(1);
  const total = member.photos.length;

  return (
    <View style={styles.container}>
      <View style={styles.cover}>
        <ScrollView
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          scrollEventThrottle={32}
          onScroll={(event) =>
            setPage(Math.round(event.nativeEvent.contentOffset.x / width) + 1)
          }>
          {member.photos.map((path, index) => (
            <CoverPhoto
              key={path}
              path={path}
              width={width}
              label={`Photo ${index + 1} of ${member.full_name}`}
            />
          ))}
        </ScrollView>
        {total > 1 && (
          <View style={styles.counter}>
            <Text style={styles.counterText}>{`${Math.min(page, total)} / ${total}`}</Text>
          </View>
        )}
      </View>
      <View style={styles.avatar}>
        <MemberAvatar
          id={member.id}
          name={member.full_name}
          photo={member.avatar_url}
          size={AVATAR_SIZE}
        />
      </View>
      <Text accessibilityRole="header" style={styles.name}>
        {member.full_name}
      </Text>
      <Text style={styles.subtitle}>{memberSubtitle(member)}</Text>
      {member.level && <Text style={styles.subtitle}>{member.level}</Text>}
      {member.can_mentor && (
        <View style={styles.mentor}>
          <Tag>Open to mentor</Tag>
        </View>
      )}
    </View>
  );
}

function CoverPhoto({ path, width, label }: { path: string; width: number; label: string }) {
  const source = usePhotoSource(path);
  return (
    <Image source={source} accessibilityLabel={label} contentFit="cover" style={{ width, height: '100%' }} />
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center' },
  cover: { alignSelf: 'stretch', height: 150, backgroundColor: '#CFE3D7' },
  counter: {
    position: 'absolute',
    right: 14,
    bottom: 14,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
  counterText: { color: '#FFFFFF', fontSize: 12, fontWeight: '600' },
  avatar: {
    marginTop: -AVATAR_SIZE / 2,
    borderWidth: 4,
    borderColor: colors.background,
    borderRadius: AVATAR_SIZE / 2 + 4,
  },
  name: {
    marginTop: 10,
    paddingHorizontal: 20,
    color: colors.text,
    fontFamily: headingFont,
    fontSize: 24,
    textAlign: 'center',
  },
  subtitle: { marginTop: 2, color: colors.textMuted, fontSize: 14 },
  mentor: { marginTop: 8 },
});
