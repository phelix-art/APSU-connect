import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';

import { FormScreen } from '@/components/layout/FormScreen';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ErrorMessage } from '@/components/ui/ErrorMessage';
import { QueryState } from '@/components/ui/QueryState';
import { SelectField } from '@/components/ui/SelectField';
import { useMyProfile } from '@/features/members/queries';
import { useProfileUpdate } from '@/features/profile/useProfileUpdate';
import { errorMessage } from '@/services/errors';
import type { AvailabilitySlot, Member } from '@/services/memberService';
import { saveMyAvailability } from '@/services/profileService';
import { colors } from '@/theme';
import { DAYS, formatTime } from '@/utils/time';

const WEEK = [1, 2, 3, 4, 5, 6, 0];

const HOURS = Array.from({ length: 17 }, (_, index) => {
  const time = `${String(index + 6).padStart(2, '0')}:00`;
  return { id: time, name: formatTime(time) };
});

export default function MentoringHoursScreen() {
  const profile = useMyProfile();
  if (profile.data) return <HoursForm profile={profile.data} />;
  return (
    <FormScreen title="Mentoring hours">
      <QueryState query={profile} />
    </FormScreen>
  );
}

function HoursForm({ profile }: { profile: Member }) {
  const router = useRouter();
  const [slots, setSlots] = useState(profile.availability);
  const save = useProfileUpdate(saveMyAvailability, () => router.back());
  const hasWrongOrder = slots.some((slot) => slot.end_time <= slot.start_time);

  const setDay = (day: number, changes: Partial<AvailabilitySlot> | null) =>
    setSlots((current) => {
      const others = current.filter((slot) => slot.day !== day);
      if (!changes) return others;
      const slot = current.find((item) => item.day === day);
      return [...others, { day, start_time: '17:00', end_time: '19:00', ...slot, ...changes }];
    });

  return (
    <FormScreen
      title="Mentoring hours"
      footer={
        <>
          {save.error && <ErrorMessage>{errorMessage(save.error)}</ErrorMessage>}
          <Button
            title="Save"
            loading={save.isPending}
            disabled={hasWrongOrder}
            onPress={() => save.mutate(slots)}
          />
        </>
      }>
      <Text style={styles.intro}>
        Turn on the days you can mentor other members. Times are in Ghana time. With every day off,
        nobody can ask you for a session.
      </Text>
      {WEEK.map((day) => {
        const slot = slots.find((item) => item.day === day);
        return (
          <Card key={day} style={styles.day}>
            <View style={styles.dayRow}>
              <Text style={styles.dayName}>{DAYS[day]}</Text>
              <Switch
                accessibilityLabel={DAYS[day]}
                value={!!slot}
                onValueChange={(on) => setDay(day, on ? {} : null)}
                trackColor={{ true: colors.green, false: colors.border }}
                thumbColor="#FFFFFF"
              />
            </View>
            {slot && (
              <View style={styles.times}>
                <View style={styles.time}>
                  <SelectField
                    label="From"
                    placeholder="From"
                    options={HOURS}
                    value={slot.start_time}
                    onChange={(time) => setDay(day, { start_time: time })}
                  />
                </View>
                <View style={styles.time}>
                  <SelectField
                    label="To"
                    placeholder="To"
                    options={HOURS}
                    value={slot.end_time}
                    onChange={(time) => setDay(day, { end_time: time })}
                  />
                </View>
              </View>
            )}
            {slot && slot.end_time <= slot.start_time && (
              <ErrorMessage>The end needs to be after the start.</ErrorMessage>
            )}
          </Card>
        );
      })}
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  intro: { color: colors.textMuted, fontSize: 14, lineHeight: 21 },
  day: { gap: 12 },
  dayRow: { flexDirection: 'row', alignItems: 'center' },
  dayName: { flex: 1, color: colors.text, fontSize: 16, fontWeight: '600' },
  times: { flexDirection: 'row', gap: 12 },
  time: { flex: 1 },
});
