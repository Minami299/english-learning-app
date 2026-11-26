import { create } from 'zustand';
import {
  DEFAULT_DAILY_GOAL,
  DEFAULT_REMINDER_TIME,
  repetitionsToBox,
} from '../constants/gamification';
import { supabase } from '../lib/supabase';
import { buildWeeklyStamps, getTodayISO } from '../utils/dateUtils';

function toLocalDateString(isoTimestamp) {
  if (!isoTimestamp) return null;
  const d = new Date(isoTimestamp);
  if (Number.isNaN(d.getTime())) return null;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function buildStudiedSet(progressRows = [], profile = null) {
  const dates = new Set();

  for (const row of progressRows) {
    const d = toLocalDateString(row.last_reviewed_at);
    if (d) dates.add(d);
  }

  // Also backfill consecutive streak days ending on profile.last_study_date
  if (profile?.last_study_date && (profile?.streak ?? 0) > 0) {
    const anchor = new Date(`${profile.last_study_date}T12:00:00`);
    if (!Number.isNaN(anchor.getTime())) {
      const count = Math.min(7, Number(profile.streak) || 1);
      for (let i = 0; i < count; i += 1) {
        const prev = new Date(anchor);
        prev.setDate(anchor.getDate() - i);
        const ds = toLocalDateString(prev);
        if (ds) dates.add(ds);
      }
    }
  }

  return dates;
}

export const useUserProgressStore = create((set, get) => ({
  xp: 0,
  streak: 0,
  masteredCount: 0,
  dailyGoal: DEFAULT_DAILY_GOAL,
  wordsStudiedToday: 0,
  reminderTime: DEFAULT_REMINDER_TIME,
  reminderEnabled: true,
  lastStudyDate: null,

  // Leitner & Home screen state
  boxCounts: [0, 0, 0, 0, 0],
  totalCardsInBoxes: 0,
  dueCount: 0,
  dueBox1Count: 0,
  vocabBoxMap: {},
  weeklyStamps: buildWeeklyStamps(new Set()),
  studiedDates: [],
  loading: false,

  setFromProfile: (profile) => {
    if (!profile) return;
    const prevDates = new Set(get().studiedDates);
    if (profile.last_study_date) {
      prevDates.add(profile.last_study_date);
    }
    const studiedDates = Array.from(prevDates);

    set({
      xp: profile.xp ?? get().xp,
      streak: profile.streak ?? get().streak,
      masteredCount: profile.mastered_count ?? get().masteredCount,
      dailyGoal: profile.daily_goal ?? get().dailyGoal,
      wordsStudiedToday: profile.words_studied_today ?? get().wordsStudiedToday,
      reminderTime: profile.reminder_time ?? get().reminderTime,
      reminderEnabled: profile.reminder_enabled ?? get().reminderEnabled,
      lastStudyDate: profile.last_study_date ?? get().lastStudyDate,
      studiedDates,
      weeklyStamps: buildWeeklyStamps(prevDates),
    });
  },

  markStudiedToday: () => {
    const today = getTodayISO();
    const nextSet = new Set(get().studiedDates);
    nextSet.add(today);
    set({
      lastStudyDate: today,
      studiedDates: Array.from(nextSet),
      weeklyStamps: buildWeeklyStamps(nextSet),
    });
  },

  fetchProgress: async (userId) => {
    if (!userId) return;
    set({ loading: true });
    try {
      const [{ data: profileData }, { data: progressRows }] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', userId).maybeSingle(),
        supabase
          .from('user_vocab_progress')
          .select('vocab_id, repetitions, interval, next_review_at, last_reviewed_at')
          .eq('user_id', userId),
      ]);

      const rows = progressRows || [];
      const counts = [0, 0, 0, 0, 0];
      const vocabBoxMap = {};
      const nowMs = Date.now();
      let dueCount = 0;
      let dueBox1Count = 0;

      for (const row of rows) {
        const box = repetitionsToBox(row.repetitions);
        if (box >= 1 && box <= 5) {
          counts[box - 1] += 1;
          vocabBoxMap[row.vocab_id] = box;
        }
        const dueMs = row.next_review_at ? new Date(row.next_review_at).getTime() : 0;
        if (dueMs <= nowMs) {
          dueCount += 1;
          if (box === 1) dueBox1Count += 1;
        }
      }

      const studiedSet = buildStudiedSet(rows, profileData);

      set({
        xp: profileData?.xp ?? 0,
        streak: profileData?.streak ?? 0,
        masteredCount: profileData?.mastered_count ?? counts[4],
        dailyGoal: profileData?.daily_goal ?? DEFAULT_DAILY_GOAL,
        wordsStudiedToday: profileData?.words_studied_today ?? 0,
        reminderTime: profileData?.reminder_time ?? DEFAULT_REMINDER_TIME,
        reminderEnabled: profileData?.reminder_enabled ?? true,
        lastStudyDate: profileData?.last_study_date ?? null,
        boxCounts: counts,
        totalCardsInBoxes: rows.length,
        dueCount,
        dueBox1Count,
        vocabBoxMap,
        studiedDates: Array.from(studiedSet),
        weeklyStamps: buildWeeklyStamps(studiedSet),
      });
    } finally {
      set({ loading: false });
    }
  },

  updateDailyGoal: async (userId, dailyGoal) => {
    if (!userId) return;
    const { data, error } = await supabase
      .from('profiles')
      .upsert({ id: userId, daily_goal: dailyGoal }, { onConflict: 'id' })
      .select()
      .single();

    if (error) throw error;
    if (data) {
      set({ dailyGoal: data.daily_goal });
    }
  },
}));
