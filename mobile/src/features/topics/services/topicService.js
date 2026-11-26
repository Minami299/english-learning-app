import { supabase } from '../../../lib/supabase';

function mapSupabaseWriteError(error, actionLabel) {
  const raw = String(error?.message || '').toLowerCase();
  if (
    raw.includes('row-level security') ||
    raw.includes('permission denied') ||
    (raw.includes('column') && raw.includes('user_id'))
  ) {
    throw new Error(
      'Chưa cập nhật quyền tạo dữ liệu trên Supabase. Hãy chạy đoạn SQL bổ sung cho bảng topics và vocabularies.'
    );
  }
  throw new Error(
    `Không thể ${actionLabel} lúc này. Kiểm tra kết nối mạng và thử lại.`
  );
}

export async function fetchTopics() {
  const { data, error } = await supabase
    .from('topics')
    .select('*, vocabularies(count)')
    .order('order_index', { ascending: true })
    .order('created_at', { ascending: false });

  if (error) throw error;

  return (data || []).map((topic) => ({
    ...topic,
    wordCount: topic.vocabularies?.[0]?.count ?? 0,
  }));
}

export async function fetchVocabulariesByTopic(topicId) {
  const { data, error } = await supabase
    .from('vocabularies')
    .select('*')
    .eq('topic_id', topicId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function createTopic({ title, description = '', level = 'B1', userId }) {
  const payload = {
    title: title.trim(),
    description: description.trim() || null,
    level: level || 'B1',
    user_id: userId,
  };

  const { data, error } = await supabase
    .from('topics')
    .insert(payload)
    .select()
    .single();

  if (error) {
    return mapSupabaseWriteError(error, 'tạo chủ đề');
  }

  return {
    ...data,
    wordCount: 0,
  };
}

export async function addVocabularyToTopic({
  topicId,
  word,
  meaning,
  phonetic = '',
  example = '',
}) {
  const payload = {
    topic_id: topicId,
    word: word.trim(),
    meaning: meaning.trim(),
    phonetic: phonetic.trim() || null,
    example: example.trim() || null,
  };

  const { data, error } = await supabase
    .from('vocabularies')
    .insert(payload)
    .select()
    .single();

  if (error) {
    return mapSupabaseWriteError(error, 'thêm từ vựng');
  }

  return data;
}
