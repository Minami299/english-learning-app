function shuffle(array) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildBlankedSentence(sentence, word) {
  if (!sentence || !word) return null;
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`${escaped}\\w*`, 'gi');
  if (!regex.test(sentence)) return null;
  return sentence.replace(regex, '________');
}

function generateSpellingDistractors(word, fallbackWords = []) {
  const clean = String(word || '').trim();
  const candidates = new Set();

  if (clean.length >= 4) {
    // Swap two interior characters
    const i = Math.max(1, Math.floor(clean.length / 2) - 1);
    const swapped =
      clean.slice(0, i) + clean[i + 1] + clean[i] + clean.slice(i + 2);
    if (swapped.toLowerCase() !== clean.toLowerCase()) candidates.add(swapped);

    // Double a consonant/letter
    const mid = Math.floor(clean.length / 2);
    const doubled = clean.slice(0, mid + 1) + clean[mid] + clean.slice(mid + 1);
    if (doubled.toLowerCase() !== clean.toLowerCase()) candidates.add(doubled);

    // Drop a vowel or interior character
    const dropped = clean.slice(0, i + 1) + clean.slice(i + 2);
    if (dropped.length >= 3 && dropped.toLowerCase() !== clean.toLowerCase()) {
      candidates.add(dropped);
    }
  }

  for (const w of fallbackWords) {
    if (w && w.toLowerCase() !== clean.toLowerCase()) {
      candidates.add(w);
    }
    if (candidates.size >= 3) break;
  }

  return Array.from(candidates).slice(0, 3);
}

export function generateQuizQuestions(vocabList = []) {
  if (vocabList.length === 0) return [];

  const shuffled = shuffle(vocabList);
  const baseTypes = ['multiple_choice', 'fill_in_blank', 'listen_and_choose'];

  return shuffled.map((vocab, index) => {
    let type = baseTypes[index % baseTypes.length];
    if (type === 'listen_and_choose' && !vocab.audio_url) {
      type = index % 2 === 0 ? 'multiple_choice' : 'fill_in_blank';
    }

    const otherVocabs = shuffle(vocabList.filter((item) => item.id !== vocab.id));

    if (type === 'multiple_choice') {
      const distractors = otherVocabs.slice(0, 3).map((item) => item.meaning);
      const options = shuffle([vocab.meaning, ...distractors]);
      return {
        id: `${vocab.id}-mc`,
        type: 'multiple_choice',
        variantLabel: 'Trắc nghiệm',
        vocab,
        prompt: vocab.word,
        phonetic: vocab.phonetic || '',
        correctAnswer: vocab.meaning,
        options,
      };
    }

    if (type === 'listen_and_choose') {
      const distractors = generateSpellingDistractors(
        vocab.word,
        otherVocabs.map((item) => item.word)
      );
      const options = shuffle([vocab.word, ...distractors]);
      return {
        id: `${vocab.id}-listen`,
        type: 'listen_and_choose',
        variantLabel: 'Nghe chọn từ',
        vocab,
        audioUrl: vocab.audio_url,
        correctAnswer: vocab.word,
        options,
      };
    }

    const blankedSentence = buildBlankedSentence(vocab.example, vocab.word);
    return {
      id: `${vocab.id}-fill`,
      type: 'fill_in_blank',
      variantLabel: 'Điền từ',
      vocab,
      blankedSentence,
      meaningHint: vocab.meaning,
      correctAnswer: vocab.word,
    };
  });
}
