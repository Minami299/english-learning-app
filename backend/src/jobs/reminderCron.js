import cron from 'node-cron';
import { env } from '../config/env.js';
import { supabaseAdmin } from '../config/supabase.js';
import { sendExpoPushMessages } from '../modules/notifications/noti.service.js';

function getCurrentHHMM(date = new Date()) {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

export async function runReminderScan() {
  const today = new Date().toISOString().slice(0, 10);
  const currentTime = getCurrentHHMM();

  const { data: users, error } = await supabaseAdmin
    .from('profiles')
    .select('id, expo_push_token, last_study_date, reminder_time, streak')
    .eq('reminder_enabled', true)
    .not('expo_push_token', 'is', null);

  if (error) {
    console.error('[reminderCron] Failed to query profiles:', error.message);
    return;
  }

  const targets = (users || []).filter((user) => {
    const notStudiedToday = user.last_study_date !== today;
    const matchesTime = !user.reminder_time || user.reminder_time <= currentTime;
    return notStudiedToday && matchesTime && user.expo_push_token;
  });

  if (targets.length === 0) {
    return;
  }

  const messages = targets.map((user) => ({
    to: user.expo_push_token,
    sound: 'default',
    title: 'Đến giờ học tiếng Anh',
    body:
      user.streak > 0
        ? `Bạn đang có chuỗi ${user.streak} ngày học. Hãy ôn vài từ vựng hôm nay để giữ chuỗi.`
        : 'Hãy dành vài phút ôn tập từ vựng hôm nay.',
    data: { screen: 'ReviewSession' },
  }));

  try {
    await sendExpoPushMessages(messages);
    console.log(`[reminderCron] Sent ${messages.length} reminder notifications.`);
  } catch (err) {
    console.error('[reminderCron] Failed to send push notifications:', err.message);
  }
}

export function startReminderCron() {
  return cron.schedule(env.reminderCronSchedule, () => {
    runReminderScan();
  });
}
