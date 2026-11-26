import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS, RADII, SPACING, TYPE_SCALE } from '../../../constants/colors';

export function AnswerOptionRow({ label, state = 'default', onPress, disabled = false }) {
  const isSelected = state === 'selected';
  const isCorrect = state === 'correct';
  const isWrong = state === 'wrong';

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.option,
        isSelected && styles.optionSelected,
        isCorrect && styles.optionCorrect,
        isWrong && styles.optionWrong,
      ]}
    >
      <Text
        style={[
          styles.optionText,
          isSelected && styles.textSelected,
          isCorrect && styles.textCorrect,
          isWrong && styles.textWrong,
        ]}
      >
        {label}
      </Text>

      {isSelected ? <View style={styles.selectedDot} /> : null}
      {isCorrect ? <View style={styles.checkIcon} /> : null}
      {isWrong ? (
        <View style={styles.crossWrap}>
          <View style={styles.crossA} />
          <View style={styles.crossB} />
        </View>
      ) : null}
    </Pressable>
  );
}

export default function MultipleChoice({
  question,
  selectedOption,
  checkState = 'idle',
  onSelect,
}) {
  const locked = checkState !== 'idle';

  const getOptionState = (option) => {
    if (checkState === 'idle') {
      return selectedOption === option ? 'selected' : 'default';
    }
    if (option === question.correctAnswer) {
      return 'correct';
    }
    if (option === selectedOption && checkState === 'wrong') {
      return 'wrong';
    }
    return 'default';
  };

  return (
    <View style={styles.container}>
      <View style={styles.promptBlock}>
        <Text style={styles.instruction}>Chọn nghĩa đúng cho từ sau</Text>
        <Text style={styles.headword}>{question.prompt}</Text>
        {question.phonetic ? (
          <Text style={styles.phonetic}>{question.phonetic}</Text>
        ) : null}
      </View>

      <View style={styles.optionsList}>
        {question.options.map((option) => (
          <AnswerOptionRow
            key={option}
            label={option}
            state={getOptionState(option)}
            disabled={locked}
            onPress={() => onSelect(option)}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: SPACING.xl,
  },
  promptBlock: {
    gap: 4,
  },
  instruction: {
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.muted,
  },
  headword: {
    fontSize: 32,
    lineHeight: 40,
    fontWeight: '700',
    color: COLORS.graphite,
    marginTop: 2,
  },
  phonetic: {
    ...TYPE_SCALE.ipa,
    color: COLORS.muted,
  },
  optionsList: {
    gap: 10,
  },
  option: {
    minHeight: 52,
    paddingHorizontal: SPACING.lg,
    paddingVertical: 13,
    borderRadius: RADII.input,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.md,
  },
  optionSelected: {
    backgroundColor: COLORS.inkSoft,
    borderWidth: 2,
    borderColor: COLORS.ink,
  },
  optionCorrect: {
    backgroundColor: COLORS.correctBg,
    borderWidth: 2,
    borderColor: COLORS.correct,
  },
  optionWrong: {
    backgroundColor: COLORS.wrongBg,
    borderWidth: 2,
    borderColor: COLORS.wrong,
  },
  optionText: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '500',
    color: COLORS.graphite,
    flex: 1,
  },
  textSelected: {
    color: COLORS.ink,
    fontWeight: '600',
  },
  textCorrect: {
    color: COLORS.correctText,
    fontWeight: '600',
  },
  textWrong: {
    color: COLORS.wrongText,
    fontWeight: '600',
  },
  selectedDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.ink,
  },
  checkIcon: {
    width: 12,
    height: 7,
    borderLeftWidth: 2.4,
    borderBottomWidth: 2.4,
    borderColor: COLORS.correct,
    transform: [{ rotate: '-45deg' }, { translateY: -1 }],
  },
  crossWrap: {
    width: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  crossA: {
    position: 'absolute',
    width: 14,
    height: 2.2,
    backgroundColor: COLORS.wrong,
    transform: [{ rotate: '45deg' }],
  },
  crossB: {
    position: 'absolute',
    width: 14,
    height: 2.2,
    backgroundColor: COLORS.wrong,
    transform: [{ rotate: '-45deg' }],
  },
});
