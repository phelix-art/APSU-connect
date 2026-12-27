import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TopBar } from '@/components/layout/TopBar';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ErrorMessage } from '@/components/ui/ErrorMessage';
import { Icon } from '@/components/ui/Icon';
import { QueryState } from '@/components/ui/QueryState';
import { Tag } from '@/components/ui/Tag';
import { useEvent, useRsvp } from '@/features/events/queries';
import { usePhotoSource } from '@/hooks/usePhotoSource';
import { errorMessage } from '@/services/errors';
import type { EventCard } from '@/services/eventService';
import { colors, headingFont } from '@/theme';
import { ghanaLongDate, ghanaTime } from '@/utils/dates';

export default function EventScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const event = useEvent(id);

  return (
    <View style={styles.screen}>
      <TopBar title="Event" />
      {event.data ? (
        <EventBody event={event.data} />
      ) : (
        <QueryState query={event} empty="This event was removed." />
      )}
    </View>
  );
}

function EventBody({ event }: { event: EventCard }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const rsvp = useRsvp(event);
  const photo = usePhotoSource(event.image_url, 'event-images');
  const hasStarted = new Date(event.starts_at) <= new Date();
  const when = `${ghanaLongDate(event.starts_at)} · ${ghanaTime(event.starts_at)}`;

  const share = () =>
    Share.share({
      message: `${event.title}\n${when} (Ghana time)\n${event.location}\n\nShared from APSU Connect`,
    }).catch(() => {
      // Closing the share menu counts as an error in browsers. There is nothing to fix.
    });

  return (
    <>
      <ScrollView style={styles.fill}>
        <View style={styles.photo}>
          {photo ? (
            <Image
              source={photo}
              accessibilityLabel={`Photo for ${event.title}`}
              contentFit="cover"
              style={StyleSheet.absoluteFill}
            />
          ) : (
            <Icon name="calendar" size={48} color={colors.green} />
          )}
        </View>
        <View style={styles.content}>
          <Tag>{event.category}</Tag>
          <Text accessibilityRole="header" style={styles.title}>
            {event.title}
          </Text>
          <View style={styles.facts}>
            <Text style={styles.fact}>{when} (Ghana time)</Text>
            <Text style={styles.fact}>{event.location}</Text>
            <Text style={styles.fact}>Posted by APSU Admin</Text>
          </View>
          {!!event.description && <Text style={styles.description}>{event.description}</Text>}
          <Pressable
            accessibilityRole="link"
            onPress={() => router.push(`/events/${event.id}/going`)}>
            <Card style={styles.going}>
              <View style={styles.count}>
                <Text style={styles.countText}>{event.going_count}</Text>
              </View>
              <Text style={styles.goingText}>
                {event.going_count === 1 ? '1 member is' : `${event.going_count} members are`} going
              </Text>
              <Icon name="chevronRight" color={colors.text} />
            </Card>
          </Pressable>
        </View>
      </ScrollView>
      <View style={[styles.bar, { paddingBottom: insets.bottom + 12 }]}>
        {rsvp.error && <ErrorMessage>{errorMessage(rsvp.error)}</ErrorMessage>}
        <View style={styles.buttons}>
          {!hasStarted && (
            <Button
              title={event.am_going ? 'Cancel RSVP' : 'RSVP: I’m going'}
              variant={event.am_going ? 'outline' : 'solid'}
              style={styles.button}
              loading={rsvp.isPending}
              onPress={() => rsvp.mutate(!event.am_going)}
            />
          )}
          <Button title="Share" variant="outline" style={styles.button} onPress={share} />
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  fill: { flex: 1 },
  photo: {
    height: 200,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.tint,
  },
  content: { gap: 12, padding: 20 },
  title: { color: colors.text, fontFamily: headingFont, fontSize: 26, lineHeight: 32 },
  facts: { gap: 6 },
  fact: { color: colors.textMuted, fontSize: 14, lineHeight: 20 },
  description: { color: colors.text, fontSize: 15, lineHeight: 23 },
  going: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  count: {
    minWidth: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
    backgroundColor: colors.tint,
  },
  countText: { color: colors.heading, fontFamily: headingFont, fontSize: 16 },
  goingText: { flex: 1, color: colors.text, fontSize: 15, fontWeight: '600' },
  bar: {
    gap: 10,
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.borderSoft,
  },
  buttons: { flexDirection: 'row', gap: 12 },
  button: { flex: 1 },
});
