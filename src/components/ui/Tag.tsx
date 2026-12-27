import { StyleSheet, Text, View } from 'react-native';

import { colors, headingFont } from '@/theme';

export function Tag({ children }: { children: string }) {
  return (
    <View style={styles.tag}>
      <Text style={styles.text}>{children}</Text>
    </View>
  );
}

export function TagList({ tags }: { tags: string[] }) {
  return (
    <View style={styles.list}>
      {tags.map((tag) => (
        <Tag key={tag}>{tag}</Tag>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: colors.tint,
  },
  text: { color: colors.heading, fontFamily: headingFont, fontSize: 12 },
});
