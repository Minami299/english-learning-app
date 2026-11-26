import React, { useMemo, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppButton from '../../../components/AppButton';
import ProgressBar from '../../../components/ProgressBar';
import { COLORS, RADII, SPACING } from '../../../constants/colors';
import { getNextTransition } from '../../../constants/gamification';
import { useAuthStore } from '../../../store/useAuthStore';
import { useUserProgressStore } from '../../../store/useUserProgressStore';
import { submitReviewResult } from '../../flashcard/services/reviewService';
import FillInBlank from '../components/FillInBlank';
import ListenAndChoose from '../components/ListenAndChoose';
import MultipleChoice from '../components/MultipleChoice';
import { generateQuizQuestions } from '../utils/quizGenerator';

export default function QuizScreen({ route, navigation }) {
  const { vocabList = [], topicTitle = '' } = route.params || {};
  const questions = useMemo(() => generateQuizQuestions(vocabList), [vocabList]);

  const user = useAuthStore((state) => state.user);
  const vocabBoxMap = useUserProgressStore((state) => state.vocabBoxMap);
  const setFromProfile = useUserProgressStore((state) => state.setFromProfile);
  const markStudiedToday = useUserProgressStore((state) => state.markStudiedToday);
  const fetchProgress = useUserProgressStore((state) => state.fetchProgress);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [typedAnswer, setTypedAnswer] = useState('');
  const [checkState, setCheckState] = useState('idle'); // 'idle' | 'correct' | 'wrong'
  const [correctCount, setCorrectCount] = useState(0);

  const boxChangesRef = useRef({});

  if (questions.length === 0) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.center}>
          <Text style={styles.emptyText}>
            Cần ít nhất 2 từ vựng trong chủ đề để bắt đầu bài tập.
          </Text>
          <AppButton
            title="Quay lại chủ đề"
            onPress={() => navigation.goBack()}
            style={styles.backBtn}
          />
        </View>
      </SafeAreaView>
    );
  }

  const currentQuestion = questions[currentIndex];
  const progress = (currentIndex + 1) / questions.length;
  const isFill = currentQuestion.type === 'fill_in_blank';
  const canCheck = isFill
    ? typedAnswer.trim().length > 0
    : Boolean(selectedOption);

  const handleCheckOrNext = async () => {
    if (checkState === 'idle') {
      if (!canCheck) return;

      const userAnswer = isFill ? typedAnswer.trim().toLowerCase() : selectedOption;
      const expected = isFill
        ? currentQuestion.correctAnswer.trim().toLowerCase()
        : currentQuestion.correctAnswer;
      const isCorrect = userAnswer === expected;

      setCheckState(isCorrect ? 'correct' : 'wrong');
      if (isCorrect) {
        setCorrectCount((prev) => prev + 1);
      }

      // Record box movement & sync with backend
      const currentBox = vocabBoxMap[currentQuestion.vocab.id] ?? 0;
      const transition = getNextTransition(currentBox, isCorrect);
      const key = isCorrect
        ? `up_${transition.fromBox}_${transition.toBox}`
        : 'reset_1';
      const prev = boxChangesRef.current[key] || {
        key,
        remembered: isCorrect,
        fromBox: transition.fromBox,
        toBox: transition.toBox,
        count: 0,
      };
      boxChangesRef.current[key] = { ...prev, count: prev.count + 1 };

      submitReviewResult(currentQuestion.vocab.id, isCorrect ? 4 : 1)
        .then((res) => {
          if (res?.profile) setFromProfile(res.profile);
        })
        .catch(() => {});

      return;
    }

    // Move to next question or result screen
    if (currentIndex + 1 >= questions.length) {
      markStudiedToday();
      if (user?.id) {
        fetchProgress(user.id).catch(() => {});
      }
      navigation.replace('QuizResult', {
        correctCount,
        totalCount: questions.length,
        topicTitle,
        boxChanges: Object.values(boxChangesRef.current),
      });
      return;
    }

    setSelectedOption(null);
    setTypedAnswer('');
    setCheckState('idle');
    setCurrentIndex((prev) => prev + 1);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Unified quiet top bar */}
        <View style={styles.headerWrap}>
          <View style={styles.headerRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Đóng bài tập"
              onPress={() => navigation.goBack()}
              style={styles.closeBtn}
            >
              <View style={styles.crossBarA} />
              <View style={styles.crossBarB} />
            </Pressable>

            <Text style={styles.counterText}>
              {currentIndex + 1} / {questions.length}
            </Text>

            <Text style={styles.variantLabel}>{currentQuestion.variantLabel}</Text>
          </View>
          <ProgressBar progress={progress} height={6} />
        </View>

        <ScrollView
          contentContainerStyle={styles.stageContent}
          keyboardShouldPersistTaps="handled"
        >
          {currentQuestion.type === 'multiple_choice' ? (
            <MultipleChoice
              question={currentQuestion}
              selectedOption={selectedOption}
              checkState={checkState}
              onSelect={setSelectedOption}
            />
          ) : null}

          {currentQuestion.type === 'fill_in_blank' ? (
            <FillInBlank
              question={currentQuestion}
              inputValue={typedAnswer}
              checkState={checkState}
              onChangeInput={setTypedAnswer}
            />
          ) : null}

          {currentQuestion.type === 'listen_and_choose' ? (
            <ListenAndChoose
              question={currentQuestion}
              selectedOption={selectedOption}
              checkState={checkState}
              onSelect={setSelectedOption}
            />
          ) : null}
        </ScrollView>

        {/* Bottom feedback + Primary action */}
        <View style={styles.footer}>
          {checkState === 'correct' && !isFill ? (
            <View style={styles.bannerCorrect}>
              <Text style={styles.bannerCorrectText}>
                Chính xác. Sẵn sàng chuyển sang câu tiếp theo.
              </Text>
            </View>
          ) : null}
          {checkState === 'wrong' && !isFill ? (
            <View style={styles.bannerWrong}>
              <Text style={styles.bannerWrongText}>
                Chưa đúng. Đáp án đúng đã được đánh dấu màu xanh.
              </Text>
            </View>
          ) : null}

          <AppButton
            title={
              checkState === 'idle'
                ? 'Kiểm tra'
                : currentIndex + 1 >= questions.length
                ? 'Xem kết quả'
                : 'Câu tiếp theo'
            }
            disabled={checkState === 'idle' && !canCheck}
            onPress={handleCheckOrNext}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.paper,
  },
  flex: {
    flex: 1,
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
  variantLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.muted,
  },
  stageContent: {
    flexGrow: 1,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.xl,
  },
  footer: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.xl,
    gap: SPACING.md,
  },
  bannerCorrect: {
    borderRadius: RADII.input,
    backgroundColor: COLORS.correctBg,
    borderWidth: 1,
    borderColor: COLORS.correct,
    paddingHorizontal: SPACING.lg,
    paddingVertical: 10,
  },
  bannerCorrectText: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.correctText,
  },
  bannerWrong: {
    borderRadius: RADII.input,
    backgroundColor: COLORS.wrongBg,
    borderWidth: 1,
    borderColor: COLORS.wrong,
    paddingHorizontal: SPACING.lg,
    paddingVertical: 10,
  },
  bannerWrongText: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.wrongText,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
    gap: SPACING.lg,
  },
  emptyText: {
    fontSize: 15,
    lineHeight: 22,
    color: COLORS.muted,
    textAlign: 'center',
  },
  backBtn: {
    minWidth: 180,
  },
});
