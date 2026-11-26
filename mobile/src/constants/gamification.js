import { LEITNER_BOX_TINTS } from './colors';

export const DEFAULT_DAILY_GOAL = 15;
export const DEFAULT_REMINDER_TIME = '20:30';
export const REMINDER_PRESETS = ['07:30', '12:15', '20:30', '21:30'];
export const WEEKDAY_LABELS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

/**
 * Maps SM-2 repetitions count stored in user_vocab_progress to Leitner Box 1..5.
 * Box 1: repetitions <= 0 (newly introduced or forgotten)
 * Box 2: repetitions === 1
 * Box 3: repetitions === 2
 * Box 4: repetitions === 3
 * Box 5: repetitions >= 4 (settled)
 */
export function repetitionsToBox(repetitions) {
  if (repetitions === undefined || repetitions === null) return 0; // Not yet studied
  if (repetitions <= 0) return 1;
  if (repetitions === 1) return 2;
  if (repetitions === 2) return 3;
  if (repetitions === 3) return 4;
  return 5;
}

export function getBoxMeta(boxNumber) {
  const clamped = Math.max(1, Math.min(5, boxNumber || 1));
  return LEITNER_BOX_TINTS[clamped - 1];
}

export function getNextTransition(currentBox, remembered) {
  const fromBox = currentBox && currentBox >= 1 ? currentBox : 1;
  if (!remembered) {
    return {
      fromBox,
      toBox: 1,
      days: 1,
      message: 'Quay về Hộp 1',
      subMessage: 'Ôn lại vào ngày mai',
    };
  }
  const toBox = currentBox === 0 ? 2 : Math.min(5, fromBox + 1);
  const meta = getBoxMeta(toBox);
  return {
    fromBox: currentBox === 0 ? 1 : fromBox,
    toBox,
    days: meta.days,
    message: currentBox === 0 ? `Đưa vào Hộp ${toBox}` : `Chuyển từ Hộp ${fromBox} sang Hộp ${toBox}`,
    subMessage: `Ôn sau ${meta.days} ngày`,
  };
}
