import app from './app.js';
import { env } from './config/env.js';
import { startReminderCron } from './jobs/reminderCron.js';

app.listen(env.port, () => {
  console.log(`[server] Backend listening on port ${env.port}`);
  startReminderCron();
});
