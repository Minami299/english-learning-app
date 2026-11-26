import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS, RADII, TYPE_SCALE } from '../constants/colors';

export default function ProgressBar({ progress = 0, height = 6, color = COLORS.ink }) {
  const clamped = Math.max(0, Math.min(1, progress));

  return (
    <View style={[styles.track, { height }]}>
      <View style={[styles.fill, { width: `${clamped * 100}%`, backgroundColor: color }]} />
    </View>
  );
}

export function LevelChip({ level = 'B1' }) {
  const upper = String(level || '').toUpperCase();
  const isAdvanced = upper === 'C1' || upper === 'C2';
  const isIntermediate = upper === 'B1' || upper === 'B2';

  return (
    <View
      style={[
        styles.chip,
        isIntermediate && styles.chipIntermediate,
        isAdvanced && styles.chipAdvanced,
      ]}
    >
      <Text
        style={[
          styles.chipText,
          isIntermediate && styles.chipTextIntermediate,
          isAdvanced && styles.chipTextAdvanced,
        ]}
      >
        {upper}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: '100%',
    backgroundColor: COLORS.border,
    borderRadius: 999,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 999,
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADII.chip,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignSelf: 'flex-start',
  },
  chipIntermediate: {
    backgroundColor: COLORS.inkSoft,
    borderColor: COLORS.inkBorder,
  },
  chipAdvanced: {
    backgroundColor: COLORS.ink,
    borderColor: COLORS.ink,
  },
  chipText: {
    ...TYPE_SCALE.captionMedium,
    color: COLORS.graphite,
  },
  chipTextIntermediate: {
    color: COLORS.ink,
  },
  chipTextAdvanced: {
    color: COLORS.white,
  },
});
