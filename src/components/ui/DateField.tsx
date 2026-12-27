import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ErrorMessage } from '@/components/ui/ErrorMessage';
import { Icon } from '@/components/ui/Icon';
import { colors, headingFont } from '@/theme';
import { ghanaShortDate, MONTHS } from '@/utils/dates';
import { DAYS } from '@/utils/time';

type Props = {
  label: string;
  placeholder?: string;
  /** "2027-01-17", or empty. */
  value: string;
  onChange: (date: string) => void;
  error?: string;
};

const toText = (date: Date) => date.toISOString().slice(0, 10);

/** Picks a day from today on. It works on plain dates, so time zones cannot shift the day. */
export function DateField({ label, placeholder = 'Choose a date', value, onChange, error }: Props) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${value ? ghanaShortDate(value) : placeholder}`}
        onPress={() => setIsOpen(true)}
        style={[styles.box, !!error && styles.boxError]}>
        <Text numberOfLines={1} style={[styles.value, !value && styles.placeholder]}>
          {value ? ghanaShortDate(value) : placeholder}
        </Text>
        <Icon name="calendar" size={18} color={colors.textMuted} />
      </Pressable>
      {!!error && <ErrorMessage>{error}</ErrorMessage>}
      {isOpen && (
        <Calendar
          title={label}
          value={value}
          onClose={() => setIsOpen(false)}
          onChange={(date) => {
            onChange(date);
            setIsOpen(false);
          }}
        />
      )}
    </View>
  );
}

type CalendarProps = {
  title: string;
  value: string;
  onChange: (date: string) => void;
  onClose: () => void;
};

function Calendar({ title, value, onChange, onClose }: CalendarProps) {
  const insets = useSafeAreaInsets();
  const today = toText(new Date());
  const start = new Date(value || today);
  const [shown, setShown] = useState({ year: start.getUTCFullYear(), month: start.getUTCMonth() });

  // Month 12 or -1 rolls over into the next or the last year.
  const move = (months: number) => {
    const next = new Date(Date.UTC(shown.year, shown.month + months, 1));
    setShown({ year: next.getUTCFullYear(), month: next.getUTCMonth() });
  };
  const firstDay = new Date(Date.UTC(shown.year, shown.month, 1));
  const dayCount = new Date(Date.UTC(shown.year, shown.month + 1, 0)).getUTCDate();
  const blanks = (firstDay.getUTCDay() + 6) % 7;
  const canGoBack = toText(firstDay) > today;

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <Pressable accessibilityLabel="Close" style={styles.backdrop} onPress={onClose} />
      <View style={[styles.sheet, { paddingBottom: insets.bottom + 20 }]}>
        <Text accessibilityRole="header" style={styles.sheetTitle}>
          {title}
        </Text>
        <View style={styles.monthRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Earlier month"
            hitSlop={12}
            disabled={!canGoBack}
            onPress={() => move(-1)}
            style={!canGoBack && styles.off}>
            <Icon name="chevronLeft" color={colors.green} />
          </Pressable>
          <Text style={styles.month}>
            {MONTHS[shown.month]} {shown.year}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Later month"
            hitSlop={12}
            onPress={() => move(1)}>
            <Icon name="chevronRight" color={colors.green} />
          </Pressable>
        </View>
        <View style={styles.grid}>
          {[1, 2, 3, 4, 5, 6, 0].map((day) => (
            <Text key={day} style={[styles.cell, styles.weekday]}>
              {DAYS[day].slice(0, 2)}
            </Text>
          ))}
          {Array.from({ length: blanks }, (_, index) => (
            <View key={`blank-${index}`} style={styles.cell} />
          ))}
          {Array.from({ length: dayCount }, (_, index) => {
            const date = toText(new Date(Date.UTC(shown.year, shown.month, index + 1)));
            const isPast = date < today;
            const isSelected = date === value;
            return (
              <Pressable
                key={date}
                accessibilityRole="button"
                accessibilityLabel={`${index + 1} ${MONTHS[shown.month]} ${shown.year}`}
                accessibilityState={{ disabled: isPast, selected: isSelected }}
                disabled={isPast}
                onPress={() => onChange(date)}
                style={styles.cell}>
                <View style={[styles.day, isSelected && styles.daySelected]}>
                  <Text
                    style={[
                      styles.dayText,
                      isPast && styles.off,
                      isSelected && styles.dayTextSelected,
                    ]}>
                    {index + 1}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  field: { gap: 8 },
  label: { color: colors.textMuted, fontSize: 13, fontWeight: '600' },
  box: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    paddingHorizontal: 14,
  },
  boxError: { borderColor: colors.error },
  value: { flex: 1, color: colors.text, fontSize: 15 },
  placeholder: { color: colors.placeholder },
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0, 0, 0, 0.4)' },
  sheet: {
    marginTop: 'auto',
    padding: 20,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    backgroundColor: colors.background,
  },
  sheetTitle: { color: colors.heading, fontFamily: headingFont, fontSize: 20 },
  monthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
  },
  month: { color: colors.text, fontSize: 16, fontWeight: '600' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: `${100 / 7}%`, height: 44, alignItems: 'center', justifyContent: 'center' },
  weekday: { color: colors.textMuted, fontSize: 12, lineHeight: 44, textAlign: 'center' },
  day: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 20 },
  daySelected: { backgroundColor: colors.green },
  dayText: { color: colors.text, fontSize: 15 },
  dayTextSelected: { color: colors.onGreen, fontWeight: '600' },
  off: { opacity: 0.3 },
});
