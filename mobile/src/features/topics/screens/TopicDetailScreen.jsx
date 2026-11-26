import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppButton from '../../../components/AppButton';
import { LevelChip } from '../../../components/ProgressBar';
import { COLORS, RADII, SPACING, TYPE_SCALE } from '../../../constants/colors';
import { useUserProgressStore } from '../../../store/useUserProgressStore';
import VocabItem from '../components/VocabItem';
import {
  addVocabularyToTopic,
  fetchVocabulariesByTopic,
} from '../services/topicService';

function AddVocabSheet({ visible, topicId, onClose, onAdded }) {
  const [word, setWord] = useState('');
  const [meaning, setMeaning] = useState('');
  const [phonetic, setPhonetic] = useState('');
  const [example, setExample] = useState('');
  const [focusedField, setFocusedField] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [savedNotice, setSavedNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const clearInputs = () => {
    setWord('');
    setMeaning('');
    setPhonetic('');
    setExample('');
    setFocusedField(null);
  };

  const handleClose = () => {
    if (submitting) return;
    clearInputs();
    setErrorMsg('');
    setSavedNotice('');
    onClose();
  };

  const handleAddWord = async () => {
    setErrorMsg('');
    setSavedNotice('');

    if (!word.trim()) {
      setErrorMsg('Chưa có từ tiếng Anh. Nhập từ cần học, ví dụ: negotiate.');
      return;
    }
    if (!meaning.trim()) {
      setErrorMsg('Chưa có nghĩa tiếng Việt. Nhập nghĩa ngắn gọn để dễ ôn tập.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await addVocabularyToTopic({
        topicId,
        word,
        meaning,
        phonetic,
        example,
      });
      onAdded(created);
      const addedWord = created.word;
      clearInputs();
      setSavedNotice(`Đã thêm từ "${addedWord}". Bạn có thể nhập tiếp từ khác hoặc bấm Xong.`);
    } catch (error) {
      setErrorMsg(error?.message || 'Không lưu được từ vựng lúc này.');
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
              <Text style={styles.sheetTitle}>Thêm từ vào chủ đề</Text>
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

            {savedNotice ? (
              <View style={styles.savedBanner}>
                <Text style={styles.savedBannerText}>{savedNotice}</Text>
              </View>
            ) : null}

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Từ tiếng Anh</Text>
              <TextInput
                style={[
                  styles.input,
                  focusedField === 'word' && styles.inputFocused,
                  Boolean(errorMsg) && !word.trim() && styles.inputError,
                ]}
                placeholder="Ví dụ: negotiate"
                placeholderTextColor={COLORS.muted}
                autoCapitalize="none"
                autoCorrect={false}
                value={word}
                onFocus={() => setFocusedField('word')}
                onBlur={() => setFocusedField(null)}
                onChangeText={(val) => {
                  setWord(val);
                  if (errorMsg) setErrorMsg('');
                }}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Nghĩa tiếng Việt</Text>
              <TextInput
                style={[
                  styles.input,
                  focusedField === 'meaning' && styles.inputFocused,
                  Boolean(errorMsg) && word.trim() && !meaning.trim() && styles.inputError,
                ]}
                placeholder="Ví dụ: đàm phán, thương lượng"
                placeholderTextColor={COLORS.muted}
                value={meaning}
                onFocus={() => setFocusedField('meaning')}
                onBlur={() => setFocusedField(null)}
                onChangeText={(val) => {
                  setMeaning(val);
                  if (errorMsg) setErrorMsg('');
                }}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Phiên âm IPA (không bắt buộc)</Text>
              <TextInput
                style={[
                  styles.input,
                  focusedField === 'phonetic' && styles.inputFocused,
                ]}
                placeholder="Ví dụ: /nɪˈɡoʊ.ʃi.eɪt/"
                placeholderTextColor={COLORS.muted}
                autoCapitalize="none"
                autoCorrect={false}
                value={phonetic}
                onFocus={() => setFocusedField('phonetic')}
                onBlur={() => setFocusedField(null)}
                onChangeText={setPhonetic}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Câu ví dụ tiếng Anh (không bắt buộc)</Text>
              <TextInput
                style={[
                  styles.input,
                  styles.multilineInput,
                  focusedField === 'example' && styles.inputFocused,
                ]}
                placeholder="Ví dụ: We need to negotiate the contract terms."
                placeholderTextColor={COLORS.muted}
                multiline
                value={example}
                onFocus={() => setFocusedField('example')}
                onBlur={() => setFocusedField(null)}
                onChangeText={setExample}
              />
            </View>

            {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

            <View style={styles.sheetActions}>
              <AppButton
                title="Xong"
                variant="secondary"
                disabled={submitting}
                onPress={handleClose}
                style={styles.halfBtn}
              />
              <AppButton
                title="Lưu từ vựng"
                loading={submitting}
                onPress={handleAddWord}
                style={styles.halfBtn}
              />
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export default function TopicDetailScreen({ route, navigation }) {
  const { topic } = route.params;
  const vocabBoxMap = useUserProgressStore((state) => state.vocabBoxMap);

  const [vocabList, setVocabList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addVisible, setAddVisible] = useState(false);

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

            <View style={styles.listSection}>
              <View style={styles.listSectionHeader}>
                <Text style={styles.sectionTitle}>Danh sách từ vựng</Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setAddVisible(true)}
                  style={styles.addWordLink}
                >
                  <Text style={styles.addWordLinkText}>+ Thêm từ mới</Text>
                </Pressable>
              </View>

              {vocabList.length === 0 ? (
                <View style={styles.emptySurface}>
                  <Text style={styles.emptyTitle}>Chủ đề chưa có từ nào</Text>
                  <Text style={styles.emptyText}>
                    Thêm ít nhất một từ tiếng Anh và nghĩa tiếng Việt để bắt đầu ôn tập với thẻ lật.
                  </Text>
                  <AppButton
                    title="Thêm từ mới"
                    onPress={() => setAddVisible(true)}
                    style={styles.emptyBtn}
                  />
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
            </View>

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

      <AddVocabSheet
        visible={addVisible}
        topicId={topic.id}
        onClose={() => setAddVisible(false)}
        onAdded={(newWord) => {
          setVocabList((prev) => [newWord, ...prev]);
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
  listSection: {
    gap: 10,
  },
  listSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.graphite,
  },
  addWordLink: {
    minHeight: 36,
    paddingHorizontal: 8,
    justifyContent: 'center',
  },
  addWordLinkText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.ink,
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
    gap: SPACING.sm,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: COLORS.graphite,
  },
  emptyText: {
    fontSize: 15,
    lineHeight: 22,
    color: COLORS.muted,
  },
  emptyBtn: {
    marginTop: SPACING.sm,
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
    maxHeight: '90%',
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
  savedBanner: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
    borderRadius: RADII.input,
    backgroundColor: COLORS.correctBg,
    borderWidth: 1,
    borderColor: COLORS.correct,
  },
  savedBannerText: {
    ...TYPE_SCALE.captionMedium,
    color: COLORS.correctText,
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
  multilineInput: {
    minHeight: 74,
    height: 'auto',
    paddingVertical: 12,
    textAlignVertical: 'top',
  },
  inputFocused: {
    borderWidth: 2,
    borderColor: COLORS.ink,
  },
  inputError: {
    borderWidth: 2,
    borderColor: COLORS.wrong,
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
