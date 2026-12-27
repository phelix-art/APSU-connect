import { Image } from 'expo-image';
import { Link, useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LightStatusBar } from '@/components/layout/LightStatusBar';
import { Avatar } from '@/components/ui/Avatar';
import { Card } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';
import { QueryState } from '@/components/ui/QueryState';
import { EventRow, RsvpButton } from '@/features/events/EventRow';
import { useEvents } from '@/features/events/queries';
import { ConnectButton } from '@/features/members/ConnectButton';
import { useMyProfile, useNetwork, useSuggestedMembers } from '@/features/members/queries';
import type { MemberCard } from '@/services/memberService';
import { colors, headingFont } from '@/theme';

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  return hour < 17 ? 'Good afternoon' : 'Good evening';
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const profile = useMyProfile();
  const requests = useNetwork('requests');
  const suggested = useSuggestedMembers();
  const events = useEvents('upcoming');

  return (
    <View style={styles.screen}>
      <LightStatusBar />
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <Image source={require('@/assets/images/apsu-crest.png')} style={styles.crest} />
        <View style={styles.names}>
          <Text style={styles.greeting}>{greeting()}</Text>
          <Text numberOfLines={1} style={styles.name}>
            {profile.data?.full_name ?? ' '}
          </Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {!!requests.data?.length && <RequestsCard requests={requests.data} />}
        {profile.data && !profile.data.department && <CompleteProfileCard />}

        <View style={styles.sectionHeader}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>
            People you may know
          </Text>
          <Link href="/discover" style={styles.sectionLink}>
            See all
          </Link>
        </View>
        {suggested.data?.length ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.peopleScroll}
            contentContainerStyle={styles.people}>
            {suggested.data.map((member) => (
              <SuggestedPerson key={member.id} member={member} />
            ))}
          </ScrollView>
        ) : (
          <QueryState
            query={suggested}
            empty="No one new to suggest yet. More people will show here as members join."
          />
        )}

        <View style={styles.sectionHeader}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>
            Upcoming event
          </Text>
          <Link href="/events" style={styles.sectionLink}>
            All events
          </Link>
        </View>
        {events.data?.length ? (
          <EventRow event={events.data[0]} action={<RsvpButton event={events.data[0]} />} />
        ) : (
          <QueryState query={events} empty="No events planned yet." />
        )}
      </ScrollView>
    </View>
  );
}

function RequestsCard({ requests }: { requests: MemberCard[] }) {
  const firstNames = requests.slice(0, 2).map((member) => member.full_name.split(' ')[0]);
  const others = requests.length - firstNames.length;
  const names =
    others > 0 ? `${firstNames.join(', ')} and ${others} more` : firstNames.join(' and ');

  return (
    <Link href={{ pathname: '/network', params: { list: 'requests' } }} asChild>
      <Pressable accessibilityRole="link">
        <Card style={styles.rowCard}>
          <View style={styles.stack}>
            {requests.slice(0, 3).map((member, index) => (
              <View key={member.id} style={[styles.stacked, index > 0 && styles.overlap]}>
                <Avatar name={member.full_name} photo={member.avatar_url} size={36} />
              </View>
            ))}
          </View>
          <View style={styles.names}>
            <Text style={styles.cardTitle}>
              {requests.length} new connection request{requests.length === 1 ? '' : 's'}
            </Text>
            <Text style={styles.cardText}>{names}</Text>
          </View>
          <Icon name="chevronRight" color={colors.text} />
        </Card>
      </Pressable>
    </Link>
  );
}

function CompleteProfileCard() {
  return (
    <Link href="/profile/edit" asChild>
      <Pressable accessibilityRole="link">
        <Card style={[styles.rowCard, styles.tinted]}>
          <View style={styles.names}>
            <Text style={styles.cardTitle}>Complete your profile</Text>
            <Text style={styles.cardText}>
              Add your department and skills so people can find you.
            </Text>
          </View>
          <Icon name="chevronRight" color={colors.text} />
        </Card>
      </Pressable>
    </Link>
  );
}

function SuggestedPerson({ member }: { member: MemberCard }) {
  const router = useRouter();
  return (
    <Card style={styles.person}>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={`Open ${member.full_name}'s profile`}
        onPress={() => router.push(`/people/${member.id}`)}
        style={styles.personInfo}>
        <Avatar name={member.full_name} photo={member.avatar_url} size={56} />
        <Text numberOfLines={1} style={styles.personName}>
          {member.full_name}
        </Text>
        <Text numberOfLines={1} style={styles.cardText}>
          {member.year_group}
        </Text>
        <Text numberOfLines={1} style={styles.cardText}>
          {member.department ?? ' '}
        </Text>
      </Pressable>
      <ConnectButton member={member} />
    </Card>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    backgroundColor: colors.green,
  },
  crest: { width: 48, height: 48 },
  names: { flex: 1, gap: 2 },
  greeting: { color: colors.onGreenMuted, fontSize: 13 },
  name: { color: colors.onGreen, fontFamily: headingFont, fontSize: 20 },
  content: { gap: 16, padding: 20 },
  rowCard: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  tinted: { borderColor: colors.green, backgroundColor: colors.tint },
  stack: { flexDirection: 'row' },
  stacked: { borderWidth: 2, borderColor: colors.background, borderRadius: 20 },
  overlap: { marginLeft: -12 },
  cardTitle: { color: colors.text, fontSize: 15, fontWeight: '600' },
  cardText: { color: colors.textMuted, fontSize: 13, lineHeight: 18 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 4 },
  sectionTitle: { flex: 1, color: colors.text, fontFamily: headingFont, fontSize: 18 },
  sectionLink: { color: colors.heading, fontSize: 13, fontWeight: '600' },
  peopleScroll: { marginHorizontal: -20 },
  people: { gap: 12, paddingHorizontal: 20, paddingBottom: 4 },
  person: { width: 170, alignItems: 'center', gap: 12 },
  personInfo: { alignSelf: 'stretch', alignItems: 'center' },
  personName: { marginTop: 10, color: colors.text, fontSize: 15, fontWeight: '600' },
});
