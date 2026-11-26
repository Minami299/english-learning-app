import React, { useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { COLORS, RADII, SPACING, TYPE_SCALE } from '../../../constants/colors';
import { REMINDER_PRESETS } from '../../../constants/gamification';

export default function ReminderPicker({
  time = '20:30',
  enabled = true,
  error = '',
  onChangeTime,
  onChangeEnabled,
}) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.headerTextWrap}>
          <Text style={styles.title}>Nhắc học hàng ngày</Text>
          <Text style={styles.subtitle}>Chỉ gửi khi bạn chưa ôn tập trong ngày</Text>
        </View>
        <Switch
          value={enabled}
          onValueChange={onChangeEnabled}
          trackColor={{ false: COLORS.borderStrong, true: COLORS.ink }}
          thumbColor={COLORS.white}
        />
      </View>

      <View style={[styles.pickerBody, !enabled && styles.pickerDisabled]}>
        <Text style={styles.label}>Giờ nhắc (định dạng 24 giờ)</Text>
        <View style={styles.presetsRow}>
          {REMINDER_PRESETS.map((preset) => {
            const active = time === preset;
            return (
              <Pressable
                key={preset}
                accessibilityRole="button"
                disabled={!enabled}
                onPress={() => onChangeTime?.(preset)}
                style={[styles.presetChip, active && styles.presetChipActive]}
              >
                <Text
                  style={[
                    styles.presetChipText,
                    active && styles.presetChipTextActive,
                  ]}
                >
                  {preset}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <TextInput
          editable={enabled}
          style={[
            styles.input,
            focused && styles.inputFocused,
            Boolean(error) && styles.inputError,
          ]}
          value={time}
          onChangeText={onChangeTime}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder="20:30"
          placeholderTextColor={COLORS.muted}
          keyboardType="numbers-and-punctuation"
          maxLength={5}
        />
        {error ? <Text style={styles.errorText}>{error}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    gap: SPACING.lg,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.md,
  },
  headerTextWrap: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.graphite,
  },
  subtitle: {
    ...TYPE_SCALE.caption,
    color: COLORS.muted,
    marginTop: 2,
  },
  pickerBody: {
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.paper,
    gap: 10,
  },
  pickerDisabled: {
    opacity: 0.45,
  },
  label: {
    ...TYPE_SCALE.captionMedium,
    color: COLORS.graphite,
  },
  presetsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  presetChip: {
    flex: 1,
    height: 44,
    borderRadius: 10,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  presetChipActive: {
    backgroundColor: COLORS.inkSoft,
    borderColor: COLORS.ink,
  },
  presetChipText: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.graphite,
  },
  presetChipTextActive: {
    color: COLORS.ink,
    fontWeight: '600',
  },
  input: {
    height: 48,
    paddingHorizontal: 14,
    borderRadius: RADII.input,
    backgroundColor: COLORS.paper,
    borderWidth: 1,
    borderColor: COLORS.border,
    fontSize: 16,
    color: COLORS.graphite,
  },
  inputFocused: {
    borderWidth: 2,
    borderColor: COLORS.ink,
    backgroundColor: COLORS.surface,
  },
  inputError: {
    borderWidth: 2,
    borderColor: COLORS.wrong,
  },
  errorText: {
    ...TYPE_SCALE.caption,
    color: COLORS.wrong,
  },
});
