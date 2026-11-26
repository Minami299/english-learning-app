import dotenv from 'dotenv';

dotenv.config();

const requiredVars = ['SUPABASE_URL', 'SUPABASE_SECRET_KEY'];

for (const key of requiredVars) {
  if (!process.env[key]) {
    console.warn(`[env] Missing environment variable: ${key}`);
  }
}

export const env = {
  port: Number(process.env.PORT) || 3000,
  supabaseUrl: process.env.SUPABASE_URL || '',
  supabaseSecretKey:
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || '',
  expoPushApiUrl:
    process.env.EXPO_PUSH_API_URL || 'https://exp.host/--/api/v2/push/send',
  reminderCronSchedule: process.env.REMINDER_CRON_SCHEDULE || '*/15 * * * *',
};
