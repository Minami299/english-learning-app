import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppButton from '../../../components/AppButton';
import { COLORS, RADII, SPACING, TYPE_SCALE } from '../../../constants/colors';
import { useUserProgressStore } from '../../../store/useUserProgressStore';
import StreakBadge from '../../progress/components/StreakBadge';

export default function QuizResultScreen({ route, navigation }) {
  const {
    correctCount = 0,
    totalCount = 0,
    topicTitle = '',
    boxChanges = [],
  } = route.params || {};

  const weeklyStamps = useUserProgressStore((state) => state.weeklyStamps);

  const forgottenCount = Math.max(0, totalCount - correctCount);
  const accuracy =
    totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.body}>
          <View>
            <Text style={styles.title}>Hoàn thành phiên ôn</Text>
            <Text style={styles.subtitle}>
              {topicTitle
                ? `Chủ đề: ${topicTitle}`
                : 'Hôm nay bạn đã hoàn thành các thẻ trong phiên học.'}
            </Text>
          </View>

          {/* Calm factual metrics */}
          <View style={styles.metricsRow}>
            <View style={styles.metricCard}>
              <Text style={styles.metricLabel}>Số thẻ đã ôn</Text>
              <Text style={styles.metricValue}>{totalCount}</Text>
            </View>

            <View style={styles.metricCard}>
              <Text style={styles.metricLabel}>Độ chính xác</Text>
              <Text style={[styles.metricValue, { color: COLORS.correct }]}>
                {accuracy}%
              </Text>
              <Text style={styles.metricDetail}>
                {correctCount} nhớ · {forgottenCount} chưa nhớ
              </Text>
            </View>
          </View>

          {/* Leitner box movements */}
          {boxChanges.length > 0 ? (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Thay đổi trong 5 hộp</Text>
              <View style={styles.changesSurface}>
                {boxChanges.map((change, index) => {
                  const label = change.remembered
                    ? `Hộp ${change.fromBox} lên Hộp ${change.toBox}`
                    : 'Quay về Hộp 1';
                  const countText = change.remembered
                    ? `+${change.count} thẻ`
                    : `${change.count} thẻ`;

                  return (
                    <View
                      key={change.key || index}
                      style={[styles.changeRow, index > 0 && styles.changeDivider]}
                    >
                      <Text style={styles.changeLabel}>{label}</Text>
                      <Text
                        style={[
                          styles.changeCount,
                          { color: change.remembered ? COLORS.correct : COLORS.wrong },
                        ]}
                      >
                        {countText}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </View>
          ) : null}

          {/* Updated weekly stamps */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Dấu học tuần này</Text>
              <Text style={styles.stampedLabel}>Đã đóng dấu hôm nay</Text>
            </View>
            <StreakBadge stamps={weeklyStamps} />
          </View>
        </View>

        <AppButton
          title="Về trang chủ"
          onPress={() => navigation.popToTop()}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.paper,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.xl,
    gap: SPACING.xl,
  },
  body: {
    gap: SPACING.xl,
  },
  title: {
    ...TYPE_SCALE.title,
    color: COLORS.graphite,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    color: COLORS.muted,
    marginTop: 4,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  metricCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: RADII.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
  },
  metricLabel: {
    ...TYPE_SCALE.caption,
    color: COLORS.muted,
  },
  metricValue: {
    ...TYPE_SCALE.title,
    color: COLORS.graphite,
    marginTop: 4,
  },
  metricDetail: {
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 4,
  },
  section: {
    gap: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.graphite,
  },
  stampedLabel: {
    ...TYPE_SCALE.captionMedium,
    color: COLORS.ink,
  },
  changesSurface: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  changeRow: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  changeDivider: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  changeLabel: {
    fontSize: 14,
    color: COLORS.graphite,
  },
  changeCount: {
    fontSize: 14,
    fontWeight: '600',
  },
});
