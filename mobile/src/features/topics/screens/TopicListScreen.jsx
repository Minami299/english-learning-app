import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppButton from '../../../components/AppButton';
import { COLORS, RADII, SPACING, TYPE_SCALE } from '../../../constants/colors';
import { useAuthStore } from '../../../store/useAuthStore';
import { useUserProgressStore } from '../../../store/useUserProgressStore';
import {
  extractDisplayName,
  formatVietnameseGreetingDate,
} from '../../../utils/dateUtils';
import DailyGoalRing from '../../progress/components/DailyGoalRing';
import StreakBadge from '../../progress/components/StreakBadge';
import TopicCard from '../components/TopicCard';
import { fetchTopics } from '../services/topicService';

/**
 * Screen 2: Trang chủ (Greeting, due block / empty state, weekly stamps, 5 Leitner boxes, topics).
 */
export function HomeScreen({ navigation }) {
  const user = useAuthStore((state) => state.user);
  const {
    boxCounts,
    totalCardsInBoxes,
    dueCount,
    dueBox1Count,
    weeklyStamps,
    fetchProgress,
  } = useUserProgressStore();

  const [topics, setTopics] = useState([]);
  const [loadingTopics, setLoadingTopics] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const tasks = [fetchTopics().then(setTopics)];
      if (user?.id) {
        tasks.push(fetchProgress(user.id));
      }
      await Promise.all(tasks);
    } catch (error) {
      console.warn('[HomeScreen]', error.message);
    } finally {
      setLoadingTopics(false);
      setRefreshing(false);
    }
  }, [user?.id, fetchProgress]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const displayName = extractDisplayName(user?.email);
  const studiedDaysInWeek = weeklyStamps.filter((s) => s.state === 'filled').length;
  const estMinutes = Math.max(1, Math.ceil(dueCount * 0.5));

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadData();
            }}
            tintColor={COLORS.ink}
          />
        }
      >
        {/* Greeting */}
        <View style={styles.greetingBlock}>
          <Text style={styles.greetingTitle}>Chào {displayName}</Text>
          <Text style={styles.greetingDate}>{formatVietnameseGreetingDate()}</Text>
        </View>

        {/* Main due review block OR Empty state */}
        <View style={styles.mainCard}>
          {dueCount > 0 ? (
            <>
              <View>
                <Text style={styles.dueTitle}>{dueCount} thẻ cần ôn hôm nay</Text>
                <Text style={styles.dueSubtitle}>
                  Khoảng {estMinutes} phút ôn tập
                  {dueBox1Count > 0 ? ` · ${dueBox1Count} thẻ từ Hộp 1` : ''}
                </Text>
              </View>
              <AppButton
                title="Bắt đầu ôn tập"
                onPress={() => navigation.navigate('ReviewSession', { mode: 'due' })}
              />
            </>
          ) : (
            <>
              <View>
                <Text style={styles.emptyHeading}>Hôm nay đã xong</Text>
                <Text style={styles.emptyBody}>
                  Chưa có thẻ nào cần ôn. Chọn một chủ đề để học từ mới.
                </Text>
              </View>
              <AppButton
                title="Xem danh sách chủ đề"
                variant="inkOutline"
                onPress={() => navigation.navigate('Topics')}
              />
            </>
          )}
        </View>

        {/* Weekly stamps */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Dấu học trong tuần</Text>
            <Text style={styles.sectionMeta}>{studiedDaysInWeek} / 7 ngày</Text>
          </View>
          <StreakBadge stamps={weeklyStamps} />
        </View>

        {/* 5 Leitner boxes (signature Home element) */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>5 hộp trí nhớ</Text>
            <Text style={styles.sectionMeta}>{totalCardsInBoxes} từ đang lưu</Text>
          </View>
          <DailyGoalRing boxCounts={boxCounts} />
        </View>

        {/* Topics list */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Chủ đề của bạn</Text>
          {loadingTopics ? (
            <View style={styles.loadingWrap}>
              <ActivityIndicator color={COLORS.ink} />
            </View>
          ) : topics.length === 0 ? (
            <View style={styles.emptyTopicsBox}>
              <Text style={styles.emptyBody}>
                Chưa có chủ đề nào. Thêm dữ liệu mẫu trên Supabase để bắt đầu học.
              </Text>
            </View>
          ) : (
            <View style={styles.topicsSurface}>
              {topics.map((topic, index) => (
                <TopicCard
                  key={topic.id}
                  topic={topic}
                  showDivider={index > 0}
                  onPress={() => navigation.navigate('TopicDetail', { topic })}
                />
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

/**
 * Tab 2: Chủ đề (Full topics directory).
 */
export default function TopicListScreen({ navigation }) {
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadTopics = useCallback(async () => {
    try {
      const data = await fetchTopics();
      setTopics(data);
    } catch (error) {
      console.warn('[TopicListScreen]', error.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadTopics();
  }, [loadTopics]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadTopics();
            }}
            tintColor={COLORS.ink}
          />
        }
      >
        <View style={styles.greetingBlock}>
          <Text style={styles.greetingTitle}>Chủ đề từ vựng</Text>
          <Text style={styles.greetingDate}>
            Chọn một chủ đề để học từ mới hoặc luyện bài tập
          </Text>
        </View>

        {loading ? (
          <View style={styles.loadingWrap}>
            <ActivityIndicator size="large" color={COLORS.ink} />
          </View>
        ) : topics.length === 0 ? (
          <View style={styles.emptyTopicsBox}>
            <Text style={styles.emptyBody}>
              Chưa có chủ đề nào trên hệ thống. Hãy chạy câu lệnh SQL khởi tạo dữ liệu mẫu.
            </Text>
          </View>
        ) : (
          <View style={styles.topicsSurface}>
            {topics.map((topic, index) => (
              <TopicCard
                key={topic.id}
                topic={topic}
                showDivider={index > 0}
                onPress={() => navigation.navigate('TopicDetail', { topic })}
              />
            ))}
          </View>
        )}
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
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xxl,
    gap: SPACING.xl,
  },
  greetingBlock: {
    paddingTop: SPACING.xs,
  },
  greetingTitle: {
    ...TYPE_SCALE.title,
    color: COLORS.graphite,
  },
  greetingDate: {
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.muted,
    marginTop: 2,
  },
  mainCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    gap: SPACING.lg,
  },
  dueTitle: {
    ...TYPE_SCALE.title,
    color: COLORS.graphite,
  },
  dueSubtitle: {
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.muted,
    marginTop: 4,
  },
  emptyHeading: {
    ...TYPE_SCALE.heading,
    fontSize: 22,
    lineHeight: 30,
    color: COLORS.graphite,
  },
  emptyBody: {
    fontSize: 15,
    lineHeight: 22,
    color: COLORS.muted,
    marginTop: 6,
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
    lineHeight: 22,
    fontWeight: '600',
    color: COLORS.graphite,
  },
  sectionMeta: {
    ...TYPE_SCALE.caption,
    color: COLORS.muted,
  },
  topicsSurface: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  emptyTopicsBox: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
  },
  loadingWrap: {
    paddingVertical: SPACING.xl,
    alignItems: 'center',
  },
});
