import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS, RADII, SPACING } from '../../../constants/colors';
import { playAudioFromUrl } from '../../../lib/audioPlayer';
import { AnswerOptionRow } from './MultipleChoice';

export default function ListenAndChoose({
  question,
  selectedOption,
  checkState = 'idle',
  onSelect,
}) {
  const locked = checkState !== 'idle';

  useEffect(() => {
    if (question.audioUrl) {
      playAudioFromUrl(question.audioUrl);
    }
  }, [question.id, question.audioUrl]);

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
      <View style={styles.promptSection}>
        <Text style={styles.instruction}>Nghe phát âm và chọn cách viết đúng</Text>
        <View style={styles.audioCard}>
          <View style={styles.audioInfo}>
            <Text style={styles.audioTitle}>Phát âm từ vựng</Text>
            <Text style={styles.audioSub}>Nhấn nút loa để nghe lại</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Phát âm từ vựng"
            onPress={() => playAudioFromUrl(question.audioUrl)}
            style={({ pressed }) => [styles.playBtn, pressed && styles.playBtnPressed]}
          >
            <View style={styles.speakerWrap}>
              <View style={styles.speakerBase} />
              <View style={styles.speakerCone} />
              <View style={styles.speakerWave} />
            </View>
          </Pressable>
        </View>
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
  promptSection: {
    gap: 10,
  },
  instruction: {
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.muted,
  },
  audioCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.md,
  },
  audioInfo: {
    flex: 1,
    gap: 2,
  },
  audioTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.graphite,
  },
  audioSub: {
    fontSize: 13,
    color: COLORS.muted,
  },
  playBtn: {
    width: 48,
    height: 48,
    borderRadius: RADII.button,
    backgroundColor: COLORS.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playBtnPressed: {
    backgroundColor: COLORS.inkPressed,
  },
  speakerWrap: {
    width: 18,
    height: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  speakerBase: {
    width: 4,
    height: 7,
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 1,
    borderBottomLeftRadius: 1,
  },
  speakerCone: {
    width: 0,
    height: 0,
    borderTopWidth: 7,
    borderBottomWidth: 7,
    borderRightWidth: 7,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
    borderRightColor: COLORS.white,
    marginLeft: -1,
  },
  speakerWave: {
    width: 5,
    height: 11,
    borderRightWidth: 2,
    borderColor: COLORS.white,
    borderTopRightRadius: 8,
    borderBottomRightRadius: 8,
    marginLeft: 2,
  },
  optionsList: {
    gap: 10,
  },
});
