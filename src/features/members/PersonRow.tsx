import { Link } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/ui/Card';
import { TagList } from '@/components/ui/Tag';
import { MemberAvatar } from '@/features/members/MemberAvatar';
import type { MemberCard } from '@/services/memberService';
import { colors } from '@/theme';

export function memberSubtitle(member: Pick<MemberCard, 'year_group' | 'department'>) {
  return [member.year_group, member.department].filter(Boolean).join(' · ');
}

type Props = {
  member: MemberCard;
  showSkills?: boolean;
  showMutual?: boolean;
  /** Sits on the right of the name. */
  action?: ReactNode;
  /** Sits under the person, across the whole card. */
  footer?: ReactNode;
};

export function PersonRow({ member, showSkills, showMutual, action, footer }: Props) {
  return (
    <Card style={styles.card}>
      <View style={styles.row}>
        <Link href={`/people/${member.id}`} asChild>
          <Pressable accessibilityRole="link" style={styles.person}>
            <MemberAvatar id={member.id} name={member.full_name} photo={member.avatar_url} />
            <View style={styles.text}>
              <Text numberOfLines={1} style={styles.name}>
                {member.full_name}
              </Text>
              <Text numberOfLines={1} style={styles.detail}>
                {memberSubtitle(member)}
              </Text>
              {showMutual && member.mutual_count > 0 && (
                <Text style={styles.detail}>
                  {member.mutual_count} mutual connection{member.mutual_count === 1 ? '' : 's'}
                </Text>
              )}
              {showSkills && member.skills.length > 0 && (
                <View style={styles.skills}>
                  <TagList tags={member.skills.slice(0, 2)} />
                </View>
              )}
            </View>
          </Pressable>
        </Link>
        {action}
      </View>
      {footer}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: 12 },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  person: { flex: 1, minWidth: 0, flexDirection: 'row', gap: 12 },
  text: { flex: 1, minWidth: 0, gap: 2 },
  name: { color: colors.text, fontSize: 16, fontWeight: '600' },
  detail: { color: colors.textMuted, fontSize: 13 },
  skills: { marginTop: 6 },
});
