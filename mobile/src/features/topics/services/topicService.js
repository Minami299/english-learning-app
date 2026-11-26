import { supabase } from '../../../lib/supabase';

export async function fetchTopics() {
  const { data, error } = await supabase
    .from('topics')
    .select('*, vocabularies(count)')
    .order('order_index', { ascending: true });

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
    .order('word', { ascending: true });

  if (error) throw error;
  return data || [];
}
