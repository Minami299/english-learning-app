import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppButton from '../../../components/AppButton';
import ProgressBar from '../../../components/ProgressBar';
import { COLORS, RADII, SPACING, TYPE_SCALE } from '../../../constants/colors';
import {
  getBoxMeta,
  getNextTransition,
  repetitionsToBox,
} from '../../../constants/gamification';
import { useAuthStore } from '../../../store/useAuthStore';
import { useUserProgressStore } from '../../../store/useUserProgressStore';
import FlipCard from '../components/FlipCard';
import RatingBar from '../components/RatingBar';
import { fetchDueReviews, submitReviewResult } from '../services/reviewService';

export default function ReviewSessionScreen({ route, navigation }) {
  const mode = route?.params?.mode || 'due';
  const passedVocabList = route?.params?.vocabList || null;
  const topicTitle = route?.params?.topicTitle || '';

  const user = useAuthStore((state) => state.user);
  const vocabBoxMap = useUserProgressStore((state) => state.vocabBoxMap);
  const setFromProfile = useUserProgressStore((state) => state.setFromProfile);
  const markStudiedToday = useUserProgressStore((state) => state.markStudiedToday);
  const fetchProgress = useUserProgressStore((state) => state.fetchProgress);

  const [cards, setCards] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [feedback, setFeedback] = useState(null);

  const sessionStatsRef = useRef({
    rememberedCount: 0,
    boxChanges: {},
  });

  const loadSession = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    sessionStatsRef.current = { rememberedCount: 0, boxChanges: {} };

    try {
      if (mode === 'topic' && Array.isArray(passedVocabList)) {
        const mapped = passedVocabList.map((vocab) => ({
          id: vocab.id,
          vocab_id: vocab.id,
          currentBox: vocabBoxMap[vocab.id] ?? 0,
          vocabularies: vocab,
        }));
        setCards(mapped);
      } else {
        const dueItems = await fetchDueReviews();
        const mapped = dueItems.map((item) => ({
          ...item,
          currentBox: repetitionsToBox(item.repetitions),
        }));
        setCards(mapped);
      }
      setCurrentIndex(0);
      setIsFlipped(false);
      setFeedback(null);
    } catch (error) {
      setErrorMsg(
        error?.message ||
          'Không tải được danh sách thẻ. Kiểm tra kết nối mạng và thử lại.'
      );
    } finally {
      setLoading(false);
    }
  }, [mode, passedVocabList, vocabBoxMap]);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  const handleAnswer = async (remembered) => {
    const currentCard = cards[currentIndex];
    const vocab = currentCard?.vocabularies;
    if (!vocab || submitting) return;

    setSubmitting(true);
    setErrorMsg('');

    const quality = remembered ? 4 : 1;
    const transition = getNextTransition(currentCard.currentBox, remembered);

    try {
      const result = await submitReviewResult(vocab.id, quality);
      if (result?.profile) {
        setFromProfile(result.profile);
      }

      // Record box movement for session summary
      if (remembered) {
        sessionStatsRef.current.rememberedCount += 1;
      }
      const key = remembered
        ? `up_${transition.fromBox}_${transition.toBox}`
        : 'reset_1';
      const prevEntry = sessionStatsRef.current.boxChanges[key] || {
        key,
        remembered,
        fromBox: transition.fromBox,
        toBox: transition.toBox,
        count: 0,
      };
      sessionStatsRef.current.boxChanges[key] = {
        ...prevEntry,
        count: prevEntry.count + 1,
      };

      setFeedback({
        status: remembered ? 'correct' : 'wrong',
        message: transition.message,
        subMessage: transition.subMessage,
      });

      setTimeout(async () => {
        const isLast = currentIndex + 1 >= cards.length;
        if (isLast) {
          markStudiedToday();
          if (user?.id) {
            fetchProgress(user.id).catch(() => {});
          }
          navigation.replace('QuizResult', {
            correctCount: sessionStatsRef.current.rememberedCount,
            totalCount: cards.length,
            topicTitle,
            boxChanges: Object.values(sessionStatsRef.current.boxChanges),
          });
          return;
        }

        setFeedback(null);
        setIsFlipped(false);
        setSubmitting(false);
        setCurrentIndex((prev) => prev + 1);
      }, 520);
    } catch (error) {
      setSubmitting(false);
      setErrorMsg(
        error?.message ||
          'Chưa lưu được kết quả thẻ này. Kiểm tra lại kết nối máy chủ.'
      );
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.ink} />
        </View>
      </SafeAreaView>
    );
  }

  if (cards.length === 0) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.topBar}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Đóng"
            onPress={() => navigation.goBack()}
            style={styles.closeBtn}
          >
            <View style={styles.crossBarA} />
            <View style={styles.crossBarB} />
          </Pressable>
        </View>
        <View style={styles.center}>
          <Text style={styles.emptyHeading}>Chưa có thẻ nào cần ôn</Text>
          <Text style={styles.emptyBody}>
            {errorMsg || 'Chọn một chủ đề để học từ mới và đưa thẻ vào hộp.'}
          </Text>
          <AppButton
            title={errorMsg ? 'Thử tải lại' : 'Về trang chủ'}
            onPress={() => (errorMsg ? loadSession() : navigation.goBack())}
            style={styles.emptyBtn}
          />
        </View>
      </SafeAreaView>
    );
  }

  const currentCard = cards[currentIndex];
  const progress = (currentIndex + 1) / cards.length;
  const boxNum = currentCard.currentBox;
  const boxMeta = boxNum >= 1 ? getBoxMeta(boxNum) : null;

  return (
    <SafeAreaView style={styles.safe}>
      {/* Top progress header */}
      <View style={styles.headerWrap}>
        <View style={styles.headerRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Đóng phiên ôn"
            onPress={() => navigation.goBack()}
            style={styles.closeBtn}
          >
            <View style={styles.crossBarA} />
            <View style={styles.crossBarB} />
          </Pressable>

          <Text style={styles.counterText}>
            {currentIndex + 1} / {cards.length}
          </Text>

          <View
            style={[
              styles.boxChip,
              boxMeta && {
                backgroundColor: boxMeta.fill,
                borderColor: boxMeta.border,
              },
            ]}
          >
            <Text style={[styles.boxChipText, boxMeta && { color: boxMeta.text }]}>
              {boxNum >= 1 ? `Hộp ${boxNum}` : 'Thẻ mới'}
            </Text>
          </View>
        </View>
        <ProgressBar progress={progress} height={6} />
      </View>

      {/* Hero Flashcard area */}
      <View style={styles.cardStage}>
        <FlipCard
          vocab={currentCard.vocabularies}
          isFlipped={isFlipped}
          feedbackStatus={feedback?.status || 'none'}
          onFlip={() => {
            if (!submitting) {
              setIsFlipped((prev) => !prev);
            }
          }}
        />
        {errorMsg ? <Text style={styles.inlineError}>{errorMsg}</Text> : null}
      </View>

      {/* Bottom one-handed actions */}
      <View style={styles.bottomActions}>
        <RatingBar
          isFlipped={isFlipped}
          onFlip={() => setIsFlipped(true)}
          onAnswer={handleAnswer}
          disabled={submitting}
          feedback={feedback}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.paper,
  },
  topBar: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xs,
  },
  headerWrap: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xs,
    paddingBottom: SPACING.sm,
    gap: 10,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  closeBtn: {
    width: 44,
    height: 44,
    marginLeft: -10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  crossBarA: {
    position: 'absolute',
    width: 18,
    height: 2,
    backgroundColor: COLORS.graphite,
    transform: [{ rotate: '45deg' }],
  },
  crossBarB: {
    position: 'absolute',
    width: 18,
    height: 2,
    backgroundColor: COLORS.graphite,
    transform: [{ rotate: '-45deg' }],
  },
  counterText: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.graphite,
  },
  boxChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADII.chip,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  boxChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.muted,
  },
  cardStage: {
    flex: 1,
    paddingHorizontal: SPACING.lg,
    justifyContent: 'center',
    gap: SPACING.md,
  },
  inlineError: {
    ...TYPE_SCALE.caption,
    color: COLORS.wrong,
    textAlign: 'center',
  },
  bottomActions: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xl,
  },
  center: {
    flex: 1,
    paddingHorizontal: SPACING.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyHeading: {
    ...TYPE_SCALE.heading,
    color: COLORS.graphite,
    textAlign: 'center',
  },
  emptyBody: {
    fontSize: 15,
    lineHeight: 22,
    color: COLORS.muted,
    textAlign: 'center',
    marginTop: 8,
    maxWidth: 300,
  },
  emptyBtn: {
    marginTop: SPACING.xl,
    minWidth: 200,
  },
});
