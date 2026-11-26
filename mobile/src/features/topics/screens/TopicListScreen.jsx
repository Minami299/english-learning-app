import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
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
import { createTopic, fetchTopics } from '../services/topicService';

const LEVEL_OPTIONS = ['A1', 'A2', 'B1', 'B2', 'C1'];

function CreateTopicSheet({ visible, onClose, onCreated, userId }) {
  const [title, setTitle] = useState('');
  const [level, setLevel] = useState('B1');
  const [description, setDescription] = useState('');
  const [focusedField, setFocusedField] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const resetForm = () => {
    setTitle('');
    setLevel('B1');
    setDescription('');
    setFocusedField(null);
    setErrorMsg('');
  };

  const handleClose = () => {
    if (submitting) return;
    resetForm();
    onClose();
  };

  const handleSubmit = async () => {
    if (!title.trim()) {
      setErrorMsg('Chưa có tên chủ đề. Nhập tên chủ đề để tiếp tục, ví dụ: Họp dự án.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');
    try {
      const created = await createTopic({
        title,
        description,
        level,
        userId,
      });
      resetForm();
      onCreated(created);
    } catch (error) {
      setErrorMsg(error?.message || 'Không tạo được chủ đề lúc này.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        style={styles.modalBackdrop}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Pressable style={styles.backdropTap} onPress={handleClose} />
        <View style={styles.sheetContainer}>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.sheetContent}
          >
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Tạo chủ đề mới</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Đóng"
                onPress={handleClose}
                style={styles.closeBtn}
              >
                <View style={styles.crossA} />
                <View style={styles.crossB} />
              </Pressable>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Tên chủ đề</Text>
              <TextInput
                style={[
                  styles.input,
                  focusedField === 'title' && styles.inputFocused,
                  Boolean(errorMsg) && !title.trim() && styles.inputError,
                ]}
                placeholder="Ví dụ: Đàm phán hợp đồng"
                placeholderTextColor={COLORS.muted}
                value={title}
                onFocus={() => setFocusedField('title')}
                onBlur={() => setFocusedField(null)}
                onChangeText={(val) => {
                  setTitle(val);
                  if (errorMsg) setErrorMsg('');
                }}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Trình độ</Text>
              <View style={styles.levelsRow}>
                {LEVEL_OPTIONS.map((lvl) => {
                  const active = level === lvl;
                  return (
                    <Pressable
                      key={lvl}
                      accessibilityRole="button"
                      onPress={() => setLevel(lvl)}
                      style={[
                        styles.levelOption,
                        active && styles.levelOptionActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.levelOptionText,
                          active && styles.levelOptionTextActive,
                        ]}
                      >
                        {lvl}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Mô tả ngắn (không bắt buộc)</Text>
              <TextInput
                style={[
                  styles.input,
                  focusedField === 'desc' && styles.inputFocused,
                ]}
                placeholder="Ví dụ: Từ vựng dùng khi trao đổi với khách hàng"
                placeholderTextColor={COLORS.muted}
                value={description}
                onFocus={() => setFocusedField('desc')}
                onBlur={() => setFocusedField(null)}
                onChangeText={setDescription}
              />
            </View>

            {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

            <View style={styles.sheetActions}>
              <AppButton
                title="Hủy"
                variant="secondary"
                disabled={submitting}
                onPress={handleClose}
                style={styles.halfBtn}
              />
              <AppButton
                title="Tạo chủ đề"
                loading={submitting}
                onPress={handleSubmit}
                style={styles.halfBtn}
              />
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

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
  const [createVisible, setCreateVisible] = useState(false);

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
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Chủ đề của bạn</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => setCreateVisible(true)}
              style={styles.inlineActionBtn}
            >
              <Text style={styles.inlineActionText}>+ Tạo chủ đề mới</Text>
            </Pressable>
          </View>

          {loadingTopics ? (
            <View style={styles.loadingWrap}>
              <ActivityIndicator color={COLORS.ink} />
            </View>
          ) : topics.length === 0 ? (
            <View style={styles.emptyTopicsBox}>
              <Text style={styles.emptyBody}>
                Chưa có chủ đề nào. Tạo chủ đề đầu tiên để thêm từ vựng cần học.
              </Text>
              <AppButton
                title="Tạo chủ đề mới"
                onPress={() => setCreateVisible(true)}
                style={styles.emptyActionBtn}
              />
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

      <CreateTopicSheet
        visible={createVisible}
        userId={user?.id}
        onClose={() => setCreateVisible(false)}
        onCreated={(newTopic) => {
          setCreateVisible(false);
          setTopics((prev) => [newTopic, ...prev]);
          navigation.navigate('TopicDetail', { topic: newTopic });
        }}
      />
    </SafeAreaView>
  );
}

/**
 * Tab 2: Chủ đề (Full topics directory + Create new topic).
 */
export default function TopicListScreen({ navigation }) {
  const user = useAuthStore((state) => state.user);
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [createVisible, setCreateVisible] = useState(false);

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

  useFocusEffect(
    useCallback(() => {
      loadTopics();
    }, [loadTopics])
  );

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
        <View style={styles.topicTabHeader}>
          <View style={styles.greetingBlock}>
            <Text style={styles.greetingTitle}>Chủ đề từ vựng</Text>
            <Text style={styles.greetingDate}>
              Tự tạo bộ thẻ riêng hoặc chọn chủ đề có sẵn để học
            </Text>
          </View>
          <AppButton
            title="Tạo chủ đề mới"
            onPress={() => setCreateVisible(true)}
          />
        </View>

        {loading ? (
          <View style={styles.loadingWrap}>
            <ActivityIndicator size="large" color={COLORS.ink} />
          </View>
        ) : topics.length === 0 ? (
          <View style={styles.emptyTopicsBox}>
            <Text style={styles.emptyBody}>
              Chưa có chủ đề nào. Bấm nút Tạo chủ đề mới ở trên để bắt đầu thêm từ vựng.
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

      <CreateTopicSheet
        visible={createVisible}
        userId={user?.id}
        onClose={() => setCreateVisible(false)}
        onCreated={(newTopic) => {
          setCreateVisible(false);
          setTopics((prev) => [newTopic, ...prev]);
          navigation.navigate('TopicDetail', { topic: newTopic });
        }}
      />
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
  topicTabHeader: {
    gap: SPACING.lg,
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
  inlineActionBtn: {
    minHeight: 36,
    paddingHorizontal: 8,
    justifyContent: 'center',
  },
  inlineActionText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.ink,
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
    gap: SPACING.md,
  },
  emptyActionBtn: {
    marginTop: SPACING.xs,
  },
  loadingWrap: {
    paddingVertical: SPACING.xl,
    alignItems: 'center',
  },

  // Modal sheet styles
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(26, 28, 36, 0.45)',
    justifyContent: 'flex-end',
  },
  backdropTap: {
    flex: 1,
  },
  sheetContainer: {
    backgroundColor: COLORS.paper,
    borderTopLeftRadius: RADII.flashcard,
    borderTopRightRadius: RADII.flashcard,
    borderTopWidth: 1,
    borderColor: COLORS.border,
    maxHeight: '88%',
  },
  sheetContent: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.xxl,
    gap: SPACING.lg,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sheetTitle: {
    ...TYPE_SCALE.heading,
    color: COLORS.graphite,
  },
  closeBtn: {
    width: 44,
    height: 44,
    marginRight: -10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  crossA: {
    position: 'absolute',
    width: 16,
    height: 2,
    backgroundColor: COLORS.graphite,
    transform: [{ rotate: '45deg' }],
  },
  crossB: {
    position: 'absolute',
    width: 16,
    height: 2,
    backgroundColor: COLORS.graphite,
    transform: [{ rotate: '-45deg' }],
  },
  fieldGroup: {
    gap: 6,
  },
  label: {
    ...TYPE_SCALE.captionMedium,
    color: COLORS.graphite,
  },
  input: {
    height: 48,
    paddingHorizontal: 14,
    borderRadius: RADII.input,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    fontSize: 16,
    color: COLORS.graphite,
  },
  inputFocused: {
    borderWidth: 2,
    borderColor: COLORS.ink,
  },
  inputError: {
    borderWidth: 2,
    borderColor: COLORS.wrong,
  },
  levelsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  levelOption: {
    flex: 1,
    height: 44,
    borderRadius: RADII.chip,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  levelOptionActive: {
    backgroundColor: COLORS.inkSoft,
    borderWidth: 1.5,
    borderColor: COLORS.ink,
  },
  levelOptionText: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.graphite,
  },
  levelOptionTextActive: {
    color: COLORS.ink,
    fontWeight: '700',
  },
  errorText: {
    ...TYPE_SCALE.caption,
    color: COLORS.wrong,
  },
  sheetActions: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: SPACING.xs,
  },
  halfBtn: {
    flex: 1,
  },
});
