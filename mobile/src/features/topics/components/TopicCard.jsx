import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LevelChip } from '../../../components/ProgressBar';
import { COLORS, SPACING, TYPE_SCALE } from '../../../constants/colors';

export default function TopicCard({ topic, onPress, showDivider = false }) {
  const countLabel =
    typeof topic.wordCount === 'number'
      ? `${topic.wordCount} từ`
      : topic.description || '';

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        showDivider && styles.divider,
        pressed && styles.rowPressed,
      ]}
    >
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={1}>
          {topic.title}
        </Text>
        {countLabel ? (
          <Text style={styles.subtitle} numberOfLines={1}>
            {countLabel}
          </Text>
        ) : null}
      </View>
      {topic.level ? <LevelChip level={topic.level} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 60,
    paddingHorizontal: SPACING.lg,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.md,
    backgroundColor: COLORS.surface,
  },
  divider: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  rowPressed: {
    backgroundColor: COLORS.paper,
  },
  info: {
    flex: 1,
  },
  title: {
    ...TYPE_SCALE.bodyMedium,
    color: COLORS.graphite,
  },
  subtitle: {
    ...TYPE_SCALE.caption,
    color: COLORS.muted,
    marginTop: 2,
  },
});
