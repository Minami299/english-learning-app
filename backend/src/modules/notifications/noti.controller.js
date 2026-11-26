import { sendError, sendSuccess } from '../../utils/response.js';
import * as notiService from './noti.service.js';

export async function registerToken(req, res, next) {
  try {
    const { expoPushToken } = req.body;
    if (!expoPushToken) {
      return sendError(res, 'expoPushToken is required', 400);
    }

    const result = await notiService.savePushToken(req.user.id, expoPushToken);
    return sendSuccess(res, result, 'Expo push token saved');
  } catch (err) {
    return next(err);
  }
}

export async function updateReminder(req, res, next) {
  try {
    const { reminderTime, reminderEnabled } = req.body;
    const result = await notiService.updateReminderSettings(req.user.id, {
      reminderTime,
      reminderEnabled,
    });
    return sendSuccess(res, result, 'Reminder settings updated');
  } catch (err) {
    return next(err);
  }
}
