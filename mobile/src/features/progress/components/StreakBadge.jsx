import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS, RADII, TYPE_SCALE } from '../../../constants/colors';

function CheckMark() {
  return <View style={styles.checkMark} />;
}

/**
 * Weekly stamp row (7 squares Mon-Sun: T2..CN).
 * States: 'filled' (studied), 'today' (outlined), 'empty' (unstudied).
 */
export default function StreakBadge({ stamps = [] }) {
  return (
    <View style={styles.card}>
      <View style={styles.row}>
        {stamps.map((item) => {
          const isFilled = item.state === 'filled';
          const isToday = item.state === 'today';

          return (
            <View key={item.label} style={styles.col}>
              <View
                style={[
                  styles.square,
                  isFilled && styles.squareFilled,
                  isToday && styles.squareToday,
                ]}
              >
                {isFilled ? <CheckMark /> : null}
                {isToday ? <View style={styles.todayDot} /> : null}
              </View>
              <Text style={[styles.dayLabel, (isToday || isFilled) && styles.dayLabelActive]}>
                {item.label}
              </Text>
            </View>
          );
        })}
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
    paddingHorizontal: 12,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  col: {
    alignItems: 'center',
    flex: 1,
  },
  square: {
    width: 36,
    height: 36,
    borderRadius: RADII.stamp,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  squareFilled: {
    backgroundColor: COLORS.ink,
    borderColor: COLORS.ink,
  },
  squareToday: {
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: COLORS.ink,
  },
  todayDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.ink,
  },
  checkMark: {
    width: 11,
    height: 6,
    borderLeftWidth: 2.2,
    borderBottomWidth: 2.2,
    borderColor: COLORS.white,
    transform: [{ rotate: '-45deg' }, { translateY: -1 }],
  },
  dayLabel: {
    ...TYPE_SCALE.caption,
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 6,
  },
  dayLabelActive: {
    color: COLORS.ink,
    fontWeight: '600',
  },
});
