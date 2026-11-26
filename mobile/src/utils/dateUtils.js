const VN_WEEKDAYS = [
  'Chủ nhật',
  'Thứ hai',
  'Thứ ba',
  'Thứ tư',
  'Thứ năm',
  'Thứ sáu',
  'Thứ bảy',
];

function toLocalDateISO(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTodayISO() {
  return toLocalDateISO(new Date());
}

export function formatVietnameseGreetingDate(date = new Date()) {
  const dayName = VN_WEEKDAYS[date.getDay()];
  const day = date.getDate();
  const month = date.getMonth() + 1;
  return `${dayName}, ${day} tháng ${month}`;
}

export function formatShortDate(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}

export function isValidTimeHHMM(value) {
  return /^([01]\d|2[0-3]):([0-5]\d)$/.test(value);
}

/**
 * Builds the 7 weekly stamp objects (Monday..Sunday) for the current week.
 * Each item has { label: 'T2'..'CN', dateISO, state: 'filled' | 'today' | 'empty' }
 */
export function buildWeeklyStamps(studiedDateSet = new Set(), now = new Date()) {
  const labels = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
  const todayISO = toLocalDateISO(now);
  const dayOfWeek = now.getDay(); // 0 = Sun, 1 = Mon ... 6 = Sat
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;

  const monday = new Date(now);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(now.getDate() + diffToMonday);

  return labels.map((label, idx) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + idx);
    const iso = toLocalDateISO(d);
    const isStudied = studiedDateSet.has(iso);

    let state = 'empty';
    if (isStudied) {
      state = 'filled';
    } else if (iso === todayISO) {
      state = 'today';
    }

    return {
      label,
      dateISO: iso,
      isToday: iso === todayISO,
      state,
    };
  });
}

export function extractDisplayName(email) {
  if (!email || typeof email !== 'string') return 'bạn';
  const raw = email.split('@')[0] || 'bạn';
  const cleaned = raw.replace(/[._0-9]+/g, ' ').trim();
  if (!cleaned) return raw;
  const parts = cleaned.split(/\s+/);
  const last = parts[parts.length - 1];
  return last.charAt(0).toUpperCase() + last.slice(1);
}
