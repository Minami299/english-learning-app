import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppButton from '../../../components/AppButton';
import { LevelChip } from '../../../components/ProgressBar';
import { COLORS, RADII, SPACING, TYPE_SCALE } from '../../../constants/colors';
import { useUserProgressStore } from '../../../store/useUserProgressStore';
import VocabItem from '../components/VocabItem';
import { fetchVocabulariesByTopic } from '../services/topicService';

export default function TopicDetailScreen({ route, navigation }) {
  const { topic } = route.params;
  const vocabBoxMap = useUserProgressStore((state) => state.vocabBoxMap);

  const [vocabList, setVocabList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchVocabulariesByTopic(topic.id)
      .then(setVocabList)
      .catch((error) => console.warn('[TopicDetailScreen]', error.message))
      .finally(() => setLoading(false));
  }, [topic.id]);

  const inBoxCount = vocabList.filter((v) => (vocabBoxMap[v.id] ?? 0) >= 1).length;

  const handleLearnNewWords = () => {
    const unlearned = vocabList.filter((v) => !vocabBoxMap[v.id]);
    const sessionVocab = unlearned.length > 0 ? unlearned : vocabList;
    navigation.navigate('ReviewSession', {
      mode: 'topic',
      topicTitle: topic.title,
      vocabList: sessionVocab,
    });
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* Custom quiet top bar */}
      <View style={styles.topBar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Quay lại"
          onPress={() => navigation.goBack()}
          style={styles.backBtn}
        >
          <View style={styles.chevronLeft} />
        </Pressable>
        <Text style={styles.topBarLabel}>Chủ đề</Text>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.ink} />
        </View>
      ) : (
        <>
          <ScrollView contentContainerStyle={styles.scrollContent}>
            <View style={styles.headerBlock}>
              <View style={styles.metaRow}>
                {topic.level ? <LevelChip level={topic.level} /> : null}
                <Text style={styles.metaText}>
                  {vocabList.length} từ · {inBoxCount} từ đã đưa vào hộp
                </Text>
              </View>
              <Text style={styles.title}>{topic.title}</Text>
              {topic.description ? (
                <Text style={styles.description}>{topic.description}</Text>
              ) : null}
            </View>

            {vocabList.length === 0 ? (
              <View style={styles.emptySurface}>
                <Text style={styles.emptyText}>
                  Chủ đề này chưa có từ vựng. Thêm từ vào bảng vocabularies để bắt đầu học.
                </Text>
              </View>
            ) : (
              <View style={styles.listSurface}>
                {vocabList.map((item, idx) => (
                  <VocabItem
                    key={item.id}
                    item={item}
                    boxNumber={vocabBoxMap[item.id] ?? 0}
                    showDivider={idx > 0}
                  />
                ))}
              </View>
            )}

            {vocabList.length >= 2 ? (
              <AppButton
                title="Làm bài tập"
                variant="secondary"
                onPress={() =>
                  navigation.navigate('Quiz', {
                    vocabList,
                    topicTitle: topic.title,
                  })
                }
              />
            ) : null}
          </ScrollView>

          {vocabList.length > 0 ? (
            <View style={styles.stickyFooter}>
              <AppButton title="Học từ mới" onPress={handleLearnNewWords} />
            </View>
          ) : null}
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.paper,
  },
  topBar: {
    height: 48,
    paddingHorizontal: SPACING.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  backBtn: {
    width: 44,
    height: 44,
    marginLeft: -10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chevronLeft: {
    width: 10,
    height: 10,
    borderLeftWidth: 2,
    borderBottomWidth: 2,
    borderColor: COLORS.graphite,
    transform: [{ rotate: '45deg' }],
  },
  topBarLabel: {
    fontSize: 15,
    fontWeight: '500',
    color: COLORS.muted,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xs,
    paddingBottom: 110,
    gap: SPACING.lg,
  },
  headerBlock: {
    gap: SPACING.sm,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  metaText: {
    ...TYPE_SCALE.caption,
    color: COLORS.muted,
  },
  title: {
    ...TYPE_SCALE.title,
    color: COLORS.graphite,
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
    color: COLORS.muted,
  },
  listSurface: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  emptySurface: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
  },
  emptyText: {
    fontSize: 15,
    lineHeight: 22,
    color: COLORS.muted,
  },
  stickyFooter: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xl,
    backgroundColor: COLORS.paper,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
});
