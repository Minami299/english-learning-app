import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS, RADII, SPACING, TYPE_SCALE } from '../../../constants/colors';
import { playAudioFromUrl } from '../../../lib/audioPlayer';

export default function VocabItem({ item, boxNumber = 0, showDivider = false }) {
  const boxLabel = boxNumber >= 1 ? `Hộp ${boxNumber}` : 'Mới';

  return (
    <View style={[styles.row, showDivider && styles.divider]}>
      <View style={styles.main}>
        <View style={styles.wordLine}>
          <Text style={styles.word}>{item.word}</Text>
          {item.phonetic ? <Text style={styles.phonetic}>{item.phonetic}</Text> : null}
        </View>
        <Text style={styles.meaning}>{item.meaning}</Text>
      </View>

      <View style={styles.rightGroup}>
        {item.audio_url ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Nghe từ ${item.word}`}
            onPress={() => playAudioFromUrl(item.audio_url)}
            style={({ pressed }) => [styles.audioBtn, pressed && styles.audioBtnPressed]}
          >
            <Text style={styles.audioText}>Nghe</Text>
          </Pressable>
        ) : null}
        <View style={[styles.boxBadge, boxNumber >= 1 && styles.boxBadgeActive]}>
          <Text style={[styles.boxBadgeText, boxNumber >= 1 && styles.boxBadgeTextActive]}>
            {boxLabel}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: SPACING.md,
    backgroundColor: COLORS.surface,
  },
  divider: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  main: {
    flex: 1,
    gap: 3,
  },
  wordLine: {
    flexDirection: 'row',
    alignItems: 'baseline',
    flexWrap: 'wrap',
    gap: 8,
  },
  word: {
    fontSize: 17,
    lineHeight: 24,
    fontWeight: '600',
    color: COLORS.graphite,
  },
  phonetic: {
    ...TYPE_SCALE.ipa,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.muted,
  },
  meaning: {
    fontSize: 15,
    lineHeight: 22,
    color: COLORS.muted,
  },
  rightGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 2,
  },
  audioBtn: {
    minHeight: 32,
    paddingHorizontal: 10,
    borderRadius: RADII.chip,
    backgroundColor: COLORS.inkSoft,
    borderWidth: 1,
    borderColor: COLORS.inkBorder,
    justifyContent: 'center',
  },
  audioBtnPressed: {
    opacity: 0.75,
  },
  audioText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.ink,
  },
  boxBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADII.chip,
    backgroundColor: COLORS.paper,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  boxBadgeActive: {
    backgroundColor: COLORS.inkSoft,
    borderColor: COLORS.inkBorder,
  },
  boxBadgeText: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.muted,
  },
  boxBadgeTextActive: {
    color: COLORS.ink,
  },
});
