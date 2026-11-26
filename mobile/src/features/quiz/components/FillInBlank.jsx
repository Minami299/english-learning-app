import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { COLORS, RADII, SPACING, TYPE_SCALE } from '../../../constants/colors';

export default function FillInBlank({
  question,
  inputValue = '',
  checkState = 'idle',
  onChangeInput,
}) {
  const [focused, setFocused] = useState(false);
  const locked = checkState !== 'idle';

  return (
    <View style={styles.container}>
      <View style={styles.promptSection}>
        <Text style={styles.instruction}>Điền từ còn thiếu vào câu</Text>
        <View style={styles.sentenceCard}>
          {question.blankedSentence ? (
            <Text style={styles.sentenceText}>{question.blankedSentence}</Text>
          ) : (
            <Text style={styles.sentenceText}>
              Từ tiếng Anh có nghĩa &ldquo;{question.meaningHint}&rdquo; là ________.
            </Text>
          )}
          <Text style={styles.hintText}>Gợi ý nghĩa: {question.meaningHint}</Text>
        </View>
      </View>

      <View style={styles.inputSection}>
        <Text style={styles.label}>Từ tiếng Anh</Text>
        <TextInput
          editable={!locked}
          style={[
            styles.input,
            (focused || (checkState === 'idle' && inputValue.trim().length > 0)) &&
              styles.inputSelected,
            checkState === 'correct' && styles.inputCorrect,
            checkState === 'wrong' && styles.inputWrong,
          ]}
          placeholder="Nhập từ còn thiếu"
          placeholderTextColor={COLORS.muted}
          autoCapitalize="none"
          autoCorrect={false}
          value={inputValue}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onChangeText={onChangeInput}
        />

        {checkState === 'correct' ? (
          <Text style={styles.feedbackCorrect}>Chính xác.</Text>
        ) : null}
        {checkState === 'wrong' ? (
          <Text style={styles.feedbackWrong}>
            Đáp án đúng là <Text style={styles.boldWord}>{question.correctAnswer}</Text>. Kiểm tra lại chính tả của từ.
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: SPACING.xl,
  },
  promptSection: {
    gap: 10,
  },
  instruction: {
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.muted,
  },
  sentenceCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    gap: SPACING.sm,
  },
  sentenceText: {
    ...TYPE_SCALE.example,
    color: COLORS.graphite,
  },
  hintText: {
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.muted,
  },
  inputSection: {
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
  inputSelected: {
    borderWidth: 2,
    borderColor: COLORS.ink,
  },
  inputCorrect: {
    backgroundColor: COLORS.correctBg,
    borderWidth: 2,
    borderColor: COLORS.correct,
    color: COLORS.correctText,
    fontWeight: '600',
  },
  inputWrong: {
    backgroundColor: COLORS.wrongBg,
    borderWidth: 2,
    borderColor: COLORS.wrong,
    color: COLORS.wrongText,
    fontWeight: '600',
  },
  feedbackCorrect: {
    ...TYPE_SCALE.captionMedium,
    color: COLORS.correctText,
    marginTop: 2,
  },
  feedbackWrong: {
    ...TYPE_SCALE.caption,
    color: COLORS.wrong,
    marginTop: 2,
  },
  boldWord: {
    fontWeight: '700',
  },
});
