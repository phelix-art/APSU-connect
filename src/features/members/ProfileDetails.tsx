import { StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';
import { TagList } from '@/components/ui/Tag';
import type { Member } from '@/services/memberService';
import { colors, headingFont } from '@/theme';
import { formatSlot } from '@/utils/time';

/** The cards on a profile, the same on my own page and on everyone else's. */
export function ProfileDetails({ member }: { member: Member }) {
  return (
    <>
      <Card style={styles.stats}>
        <Stat value={member.connections_count} label="Connections" />
        <Stat value={member.graduation_year} label="Year group" />
        <Stat value={member.sessions_count} label="Sessions" />
      </Card>
      {member.bio && (
        <Card style={styles.card}>
          <Text style={styles.title}>About</Text>
          <Text style={styles.text}>{member.bio}</Text>
        </Card>
      )}
      {member.skills.length > 0 && (
        <Card style={styles.card}>
          <Text style={styles.title}>Skills and interests</Text>
          <TagList tags={member.skills} />
        </Card>
      )}
      {member.availability.length > 0 && (
        <Card style={styles.hours}>
          <View style={styles.hoursText}>
            <Text style={styles.title}>Available to mentor</Text>
            <Text style={styles.text}>
              {member.availability.map(formatSlot).join(' · ')} (Ghana time)
            </Text>
          </View>
          <Icon name="clock" color={colors.text} />
        </Card>
      )}
    </>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  stats: { flexDirection: 'row' },
  stat: { flex: 1, alignItems: 'center', gap: 2 },
  statValue: { color: colors.heading, fontFamily: headingFont, fontSize: 20 },
  statLabel: { color: colors.textMuted, fontSize: 13 },
  card: { gap: 8 },
  title: { color: colors.text, fontSize: 16, fontWeight: '600' },
  text: { color: colors.textMuted, fontSize: 14, lineHeight: 21 },
  hours: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  hoursText: { flex: 1, gap: 4 },
});
