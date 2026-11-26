import React, { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  COLORS,
  FLASHCARD_SHADOW,
  RADII,
  SPACING,
  TYPE_SCALE,
} from '../../../constants/colors';
import { playAudioFromUrl } from '../../../lib/audioPlayer';

function SpeakerIcon() {
  return (
    <View style={styles.speakerWrap}>
      <View style={styles.speakerBase} />
      <View style={styles.speakerCone} />
      <View style={styles.speakerWave} />
    </View>
  );
}

function EmphasizedExample({ sentence, targetWord }) {
  if (!sentence) return null;
  if (!targetWord) {
    return <Text style={styles.exampleText}>{sentence}</Text>;
  }

  const escaped = targetWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escaped}\\w*)`, 'gi');
  const parts = sentence.split(regex);

  return (
    <Text style={styles.exampleText}>
      {parts.map((part, index) => {
        const isMatch = part.toLowerCase().startsWith(targetWord.toLowerCase());
        return isMatch ? (
          <Text key={index} style={styles.exampleEmphasis}>
            {part}
          </Text>
        ) : (
          <Text key={index}>{part}</Text>
        );
      })}
    </Text>
  );
}

export default function FlipCard({ vocab, isFlipped, onFlip, feedbackStatus = 'none' }) {
  const [reduceMotion, setReduceMotion] = useState(false);
  const [audioNotice, setAudioNotice] = useState('');
  const flipAnim = useRef(new Animated.Value(isFlipped ? 1 : 0)).current;

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => {
        if (mounted) setReduceMotion(Boolean(enabled));
      })
      .catch(() => {});

    const sub = AccessibilityInfo.addEventListener?.('reduceMotionChanged', (enabled) => {
      setReduceMotion(Boolean(enabled));
    });
    return () => {
      mounted = false;
      sub?.remove?.();
    };
  }, []);

  useEffect(() => {
    setAudioNotice('');
  }, [vocab?.id]);

  useEffect(() => {
    const target = isFlipped ? 1 : 0;
    if (reduceMotion) {
      flipAnim.setValue(target);
      return;
    }
    Animated.timing(flipAnim, {
      toValue: target,
      duration: 300,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [isFlipped, reduceMotion, flipAnim]);

  if (!vocab) return null;

  const scaleX = flipAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [1, 0.04, 1],
  });

  const handleAudioPress = () => {
    if (vocab.audio_url) {
      setAudioNotice('');
      playAudioFromUrl(vocab.audio_url);
    } else {
      setAudioNotice('Từ này chưa có tệp phát âm');
    }
  };

  const borderColor =
    feedbackStatus === 'correct'
      ? COLORS.correct
      : feedbackStatus === 'wrong'
      ? COLORS.wrong
      : COLORS.border;

  return (
    <Animated.View style={{ transform: [{ scaleX }] }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={isFlipped ? 'Mặt sau thẻ từ vựng' : 'Mặt trước thẻ từ vựng'}
        onPress={onFlip}
        style={[
          styles.card,
          FLASHCARD_SHADOW,
          { borderColor, borderWidth: feedbackStatus !== 'none' ? 2 : 1 },
        ]}
      >
        {/* Card header */}
        <View style={styles.cardHeader}>
          <Text style={styles.sideLabel}>{isFlipped ? 'Mặt sau' : 'Mặt trước'}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Nghe phát âm từ ${vocab.word}`}
            onPress={(e) => {
              e.stopPropagation?.();
              handleAudioPress();
            }}
            style={({ pressed }) => [styles.audioBtn, pressed && styles.audioBtnPressed]}
          >
            <SpeakerIcon />
            <Text style={styles.audioBtnText}>Nghe</Text>
          </Pressable>
        </View>

        {/* Card body */}
        {!isFlipped ? (
          <View style={styles.frontBody}>
            {/* ONLY place in the entire app using the yellow highlighter (#FFE14D) */}
            <View style={styles.headwordWrap}>
              <View style={styles.highlighterMain} />
              <View style={styles.highlighterEdge} />
              <Text style={styles.headword}>{vocab.word}</Text>
            </View>

            {vocab.phonetic ? <Text style={styles.ipa}>{vocab.phonetic}</Text> : null}
            {audioNotice ? <Text style={styles.audioNotice}>{audioNotice}</Text> : null}
          </View>
        ) : (
          <View style={styles.backBody}>
            <View style={styles.meaningSection}>
              <Text style={styles.backHeadword}>
                {vocab.word}
                {vocab.phonetic ? ` · ${vocab.phonetic}` : ''}
              </Text>
              <Text style={styles.meaningText}>{vocab.meaning}</Text>
            </View>

            {vocab.example ? (
              <View style={styles.exampleSection}>
                <Text style={styles.exampleLabel}>Câu ví dụ</Text>
                <EmphasizedExample sentence={vocab.example} targetWord={vocab.word} />
              </View>
            ) : null}

            {audioNotice ? <Text style={styles.audioNotice}>{audioNotice}</Text> : null}
          </View>
        )}

        {/* Card footer hint */}
        <Text style={styles.flipHint}>
          {isFlipped
            ? 'Chạm vào thẻ để quay lại mặt trước'
            : 'Chạm vào thẻ để lật xem nghĩa'}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.flashcard,
    padding: SPACING.xl,
    minHeight: 370,
    justifyContent: 'space-between',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sideLabel: {
    ...TYPE_SCALE.caption,
    color: COLORS.muted,
  },
  audioBtn: {
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: RADII.input,
    backgroundColor: COLORS.paper,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  audioBtnPressed: {
    backgroundColor: COLORS.inkSoft,
    borderColor: COLORS.ink,
  },
  audioBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.ink,
  },
  speakerWrap: {
    width: 16,
    height: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  speakerBase: {
    width: 4,
    height: 6,
    backgroundColor: COLORS.ink,
    borderTopLeftRadius: 1,
    borderBottomLeftRadius: 1,
  },
  speakerCone: {
    width: 0,
    height: 0,
    borderTopWidth: 6,
    borderBottomWidth: 6,
    borderRightWidth: 6,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
    borderRightColor: COLORS.ink,
    marginLeft: -1,
  },
  speakerWave: {
    width: 5,
    height: 10,
    borderRightWidth: 1.8,
    borderColor: COLORS.ink,
    borderTopRightRadius: 8,
    borderBottomRightRadius: 8,
    marginLeft: 2,
  },
  frontBody: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.xl,
  },
  headwordWrap: {
    position: 'relative',
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  highlighterMain: {
    position: 'absolute',
    left: -4,
    right: -4,
    bottom: 4,
    height: 20,
    backgroundColor: COLORS.highlighter,
    borderTopLeftRadius: 6,
    borderBottomRightRadius: 7,
    borderTopRightRadius: 3,
    borderBottomLeftRadius: 4,
    transform: [{ rotate: '-1.1deg' }, { skewX: '-6deg' }],
  },
  highlighterEdge: {
    position: 'absolute',
    left: 4,
    right: -6,
    bottom: 2,
    height: 14,
    backgroundColor: COLORS.highlighter,
    borderRadius: 4,
    opacity: 0.85,
    transform: [{ rotate: '0.5deg' }],
  },
  headword: {
    ...TYPE_SCALE.display,
    color: COLORS.graphite,
    textAlign: 'center',
  },
  ipa: {
    ...TYPE_SCALE.ipa,
    fontSize: 16,
    lineHeight: 24,
    color: COLORS.muted,
    marginTop: SPACING.md,
    textAlign: 'center',
  },
  audioNotice: {
    ...TYPE_SCALE.caption,
    color: COLORS.muted,
    marginTop: SPACING.sm,
  },
  backBody: {
    paddingVertical: SPACING.md,
    gap: SPACING.lg,
  },
  meaningSection: {
    paddingBottom: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.paper,
    gap: 6,
  },
  backHeadword: {
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.muted,
  },
  meaningText: {
    fontSize: 22,
    lineHeight: 30,
    fontWeight: '600',
    color: COLORS.graphite,
  },
  exampleSection: {
    gap: 6,
  },
  exampleLabel: {
    ...TYPE_SCALE.caption,
    color: COLORS.muted,
  },
  exampleText: {
    ...TYPE_SCALE.example,
    color: COLORS.graphite,
    maxWidth: 320,
  },
  exampleEmphasis: {
    fontWeight: '700',
    color: COLORS.ink,
    textDecorationLine: 'underline',
  },
  flipHint: {
    ...TYPE_SCALE.caption,
    color: COLORS.muted,
    textAlign: 'center',
  },
});
