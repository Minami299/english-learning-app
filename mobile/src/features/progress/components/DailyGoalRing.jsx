import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS, LEITNER_BOX_TINTS, RADII, TYPE_SCALE } from '../../../constants/colors';

function IllustratedLeitnerBox({ meta, count }) {
  return (
    <View style={styles.boxCol}>
      <View style={styles.illustrationWrap}>
        {/* Back folder tab */}
        <View style={[styles.backTab, { backgroundColor: meta.border }]} />
        {/* White paper index card peeking out */}
        <View style={[styles.peekingCard, { borderColor: meta.border }]}>
          <View style={[styles.cardRuleLine, { backgroundColor: meta.border }]} />
        </View>
        {/* Front paper box pocket */}
        <View
          style={[
            styles.boxBody,
            { backgroundColor: meta.fill, borderColor: meta.border },
          ]}
        >
          {/* Thumb notch cutout */}
          <View style={[styles.thumbNotch, { borderColor: meta.border }]} />
          <Text style={[styles.boxCount, { color: meta.text }]}>{count}</Text>
        </View>
      </View>
      <Text style={styles.boxName}>Hộp {meta.box}</Text>
      <Text style={styles.boxInterval}>{meta.intervalLabel}</Text>
    </View>
  );
}

/**
 * Illustrated 5 Leitner card-boxes row (signature Home element).
 */
export default function DailyGoalRing({ boxCounts = [0, 0, 0, 0, 0] }) {
  return (
    <View style={styles.card}>
      <View style={styles.boxesRow}>
        {LEITNER_BOX_TINTS.map((meta, idx) => (
          <IllustratedLeitnerBox
            key={meta.box}
            meta={meta}
            count={boxCounts[idx] ?? 0}
          />
        ))}
      </View>
    </View>
  );
}

/**
 * Stepper control for Daily Goal on Profile / Settings screen.
 */
export function DailyGoalStepper({ value = 15, onChange }) {
  const handleDecrease = () => onChange?.(Math.max(5, value - 5));
  const handleIncrease = () => onChange?.(Math.min(50, value + 5));

  return (
    <View style={styles.stepperCard}>
      <View>
        <Text style={styles.stepperTitle}>Mục tiêu mỗi ngày</Text>
        <Text style={styles.stepperSub}>Số thẻ mới và thẻ ôn khuyến nghị mỗi phiên</Text>
      </View>
      <View style={styles.stepperRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Giảm mục tiêu 5 thẻ"
          onPress={handleDecrease}
          style={({ pressed }) => [styles.stepBtn, pressed && styles.stepBtnPressed]}
        >
          <Text style={styles.stepBtnText}>−</Text>
        </Pressable>

        <View style={styles.stepValueWrap}>
          <Text style={styles.stepValueNumber}>{value}</Text>
          <Text style={styles.stepValueUnit}>thẻ / ngày</Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Tăng mục tiêu 5 thẻ"
          onPress={handleIncrease}
          style={({ pressed }) => [styles.stepBtn, pressed && styles.stepBtnPressed]}
        >
          <Text style={styles.stepBtnText}>+</Text>
        </Pressable>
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
    paddingVertical: 14,
    paddingHorizontal: 10,
  },
  boxesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  boxCol: {
    flex: 1,
    alignItems: 'center',
  },
  illustrationWrap: {
    width: '100%',
    paddingTop: 2,
  },
  backTab: {
    width: '44%',
    height: 5,
    borderTopLeftRadius: 3,
    borderTopRightRadius: 4,
    marginLeft: 5,
    opacity: 0.75,
  },
  peekingCard: {
    width: '78%',
    height: 11,
    alignSelf: 'center',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderBottomWidth: 0,
    borderTopLeftRadius: 3,
    borderTopRightRadius: 3,
    marginTop: -1,
    justifyContent: 'center',
    paddingHorizontal: 5,
  },
  cardRuleLine: {
    width: '65%',
    height: 1.5,
    borderRadius: 1,
  },
  boxBody: {
    width: '100%',
    height: 44,
    borderWidth: 1.5,
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    marginTop: -1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  thumbNotch: {
    position: 'absolute',
    top: -7,
    width: 16,
    height: 13,
    borderRadius: 8,
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
  },
  boxCount: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 4,
  },
  boxName: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.graphite,
    marginTop: 6,
  },
  boxInterval: {
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 1,
  },

  // Stepper styles
  stepperCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    gap: 14,
  },
  stepperTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.graphite,
  },
  stepperSub: {
    ...TYPE_SCALE.caption,
    color: COLORS.muted,
    marginTop: 2,
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepBtn: {
    width: 48,
    height: 48,
    borderRadius: RADII.input,
    backgroundColor: COLORS.paper,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnPressed: {
    backgroundColor: COLORS.inkSoft,
    borderColor: COLORS.ink,
  },
  stepBtnText: {
    fontSize: 22,
    fontWeight: '600',
    color: COLORS.graphite,
    lineHeight: 24,
  },
  stepValueWrap: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  stepValueNumber: {
    ...TYPE_SCALE.title,
    color: COLORS.graphite,
  },
  stepValueUnit: {
    fontSize: 14,
    color: COLORS.muted,
  },
});
