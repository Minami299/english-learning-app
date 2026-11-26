import { env } from '../../config/env.js';
import { supabaseAdmin } from '../../config/supabase.js';

export async function savePushToken(userId, expoPushToken) {
  const { data, error } = await supabaseAdmin
    .from('profiles')
    .upsert(
      {
        id: userId,
        expo_push_token: expoPushToken,
      },
      { onConflict: 'id' }
    )
    .select('id, expo_push_token')
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function updateReminderSettings(userId, { reminderTime, reminderEnabled }) {
  const payload = { id: userId };
  if (reminderTime !== undefined) payload.reminder_time = reminderTime;
  if (reminderEnabled !== undefined) payload.reminder_enabled = Boolean(reminderEnabled);

  const { data, error } = await supabaseAdmin
    .from('profiles')
    .upsert(payload, { onConflict: 'id' })
    .select('id, reminder_time, reminder_enabled')
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function sendExpoPushMessages(messages) {
  if (!Array.isArray(messages) || messages.length === 0) {
    return [];
  }

  const response = await fetch(env.expoPushApiUrl, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Accept-encoding': 'gzip, deflate',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(messages),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Expo Push API failed (${response.status}): ${text}`);
  }

  return response.json();
}
