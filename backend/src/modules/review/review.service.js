import { supabaseAdmin } from '../../config/supabase.js';

const XP_BY_QUALITY = {
  0: 2,
  1: 2,
  2: 5,
  3: 10,
  4: 15,
  5: 20,
};

function getTodayDateString(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

function getYesterdayDateString(date = new Date()) {
  const prev = new Date(date);
  prev.setUTCDate(prev.getUTCDate() - 1);
  return prev.toISOString().slice(0, 10);
}

export function calculateSM2({ quality, repetitions = 0, interval = 0, easeFactor = 2.5 }) {
  const q = Math.max(0, Math.min(5, Number(quality)));
  let nextRepetitions = repetitions;
  let nextInterval = interval;
  let nextEase = easeFactor;

  if (q < 3) {
    nextRepetitions = 0;
    nextInterval = 1;
  } else {
    if (nextRepetitions === 0) {
      nextInterval = 1;
    } else if (nextRepetitions === 1) {
      nextInterval = 6;
    } else {
      nextInterval = Math.round(nextInterval * nextEase);
    }
    nextRepetitions += 1;
  }

  nextEase = nextEase + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));
  if (nextEase < 1.3) {
    nextEase = 1.3;
  }

  const nextReviewAt = new Date();
  nextReviewAt.setUTCDate(nextReviewAt.getUTCDate() + nextInterval);

  const isMastered = nextRepetitions >= 3 && nextInterval >= 6;

  return {
    repetitions: nextRepetitions,
    interval: nextInterval,
    ease_factor: Number(nextEase.toFixed(2)),
    next_review_at: nextReviewAt.toISOString(),
    is_mastered: isMastered,
  };
}

export async function getDueReviews(userId, limit = 20) {
  const nowIso = new Date().toISOString();

  const { data, error } = await supabaseAdmin
    .from('user_vocab_progress')
    .select(
      `
      id,
      vocab_id,
      repetitions,
      interval,
      ease_factor,
      next_review_at,
      is_mastered,
      vocabularies (
        id,
        topic_id,
        word,
        phonetic,
        meaning,
        example,
        audio_url
      )
    `
    )
    .eq('user_id', userId)
    .lte('next_review_at', nowIso)
    .order('next_review_at', { ascending: true })
    .limit(limit);

  if (error) {
    throw error;
  }

  return data || [];
}

export async function submitReview(userId, vocabId, quality) {
  const q = Number(quality);
  if (Number.isNaN(q) || q < 0 || q > 5) {
    const err = new Error('quality must be an integer between 0 and 5');
    err.statusCode = 400;
    throw err;
  }

  const { data: existing, error: fetchError } = await supabaseAdmin
    .from('user_vocab_progress')
    .select('*')
    .eq('user_id', userId)
    .eq('vocab_id', vocabId)
    .maybeSingle();

  if (fetchError) {
    throw fetchError;
  }

  const sm2 = calculateSM2({
    quality: q,
    repetitions: existing?.repetitions ?? 0,
    interval: existing?.interval ?? 0,
    easeFactor: existing?.ease_factor ?? 2.5,
  });

  const nowIso = new Date().toISOString();
  const payload = {
    user_id: userId,
    vocab_id: vocabId,
    ...sm2,
    last_reviewed_at: nowIso,
  };

  const { data: savedProgress, error: upsertError } = await supabaseAdmin
    .from('user_vocab_progress')
    .upsert(payload, { onConflict: 'user_id,vocab_id' })
    .select()
    .single();

  if (upsertError) {
    throw upsertError;
  }

  const profileStats = await updateUserStats(userId, q);

  return {
    cardProgress: savedProgress,
    profile: profileStats,
  };
}

async function updateUserStats(userId, quality) {
  const today = getTodayDateString();
  const yesterday = getYesterdayDateString();
  const gainedXp = XP_BY_QUALITY[quality] ?? 5;

  const { data: profile, error: profileError } = await supabaseAdmin
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  if (profileError) {
    throw profileError;
  }

  const { count: masteredCount, error: countError } = await supabaseAdmin
    .from('user_vocab_progress')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('is_mastered', true);

  if (countError) {
    throw countError;
  }

  const currentXp = profile?.xp ?? 0;
  const currentStreak = profile?.streak ?? 0;
  const lastStudyDate = profile?.last_study_date ?? null;
  const wordsToday =
    lastStudyDate === today ? (profile?.words_studied_today ?? 0) + 1 : 1;

  let nextStreak = currentStreak;
  if (lastStudyDate === today) {
    nextStreak = Math.max(1, currentStreak);
  } else if (lastStudyDate === yesterday) {
    nextStreak = currentStreak + 1;
  } else {
    nextStreak = 1;
  }

  const updates = {
    id: userId,
    xp: currentXp + gainedXp,
    streak: nextStreak,
    last_study_date: today,
    words_studied_today: wordsToday,
    mastered_count: masteredCount ?? 0,
  };

  const { data: updatedProfile, error: updateError } = await supabaseAdmin
    .from('profiles')
    .upsert(updates, { onConflict: 'id' })
    .select()
    .single();

  if (updateError) {
    throw updateError;
  }

  return updatedProfile;
}
