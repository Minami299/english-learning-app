import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import AppButton from '../../../components/AppButton';
import { COLORS, RADII, SPACING, TYPE_SCALE } from '../../../constants/colors';

export default function RatingBar({
  isFlipped,
  onFlip,
  onAnswer,
  disabled = false,
  feedback = null,
}) {
  if (!isFlipped) {
    return <AppButton title="Lật xem nghĩa" onPress={onFlip} disabled={disabled} />;
  }

  const isCorrect = feedback?.status === 'correct';
  const isWrong = feedback?.status === 'wrong';

  return (
    <View style={styles.wrap}>
      {feedback ? (
        <View
          style={[
            styles.banner,
            isCorrect ? styles.bannerCorrect : styles.bannerWrong,
          ]}
        >
          <Text
            style={[
              styles.bannerTitle,
              isCorrect ? styles.bannerTextCorrect : styles.bannerTextWrong,
            ]}
          >
            {feedback.message}
          </Text>
          <Text
            style={[
              styles.bannerSub,
              isCorrect ? styles.bannerTextCorrect : styles.bannerTextWrong,
            ]}
          >
            {feedback.subMessage}
          </Text>
        </View>
      ) : null}

      <View style={styles.row}>
        <AppButton
          title="Chưa nhớ"
          variant="secondary"
          disabled={disabled}
          onPress={() => onAnswer(false)}
          style={[
            styles.halfBtn,
            isWrong && styles.wrongSelectedBtn,
          ]}
          textStyle={isWrong ? styles.wrongSelectedText : undefined}
        />
        <AppButton
          title="Nhớ rồi"
          variant="primary"
          disabled={disabled}
          onPress={() => onAnswer(true)}
          style={[
            styles.halfBtn,
            isCorrect && styles.correctSelectedBtn,
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: SPACING.md,
  },
  banner: {
    borderRadius: RADII.input,
    borderWidth: 1,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  bannerCorrect: {
    backgroundColor: COLORS.correctBg,
    borderColor: COLORS.correct,
  },
  bannerWrong: {
    backgroundColor: COLORS.wrongBg,
    borderColor: COLORS.wrong,
  },
  bannerTitle: {
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
  },
  bannerSub: {
    ...TYPE_SCALE.caption,
  },
  bannerTextCorrect: {
    color: COLORS.correctText,
  },
  bannerTextWrong: {
    color: COLORS.wrongText,
  },
  row: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  halfBtn: {
    flex: 1,
  },
  correctSelectedBtn: {
    backgroundColor: COLORS.correct,
  },
  wrongSelectedBtn: {
    borderColor: COLORS.wrong,
    borderWidth: 2,
    backgroundColor: COLORS.wrongBg,
  },
  wrongSelectedText: {
    color: COLORS.wrongText,
    fontWeight: '600',
  },
});
