import { Platform } from 'react-native';

export const COLORS = {
  ink: '#1F2BB8',
  inkPressed: '#17208E',
  inkSoft: '#EAECF8',
  inkBorder: '#C5CBF0',
  paper: '#EEF0F6',
  surface: '#FFFFFF',
  graphite: '#1A1C24',
  muted: '#5B6072',
  border: '#D8DCE8',
  borderStrong: '#B8BFCF',
  highlighter: '#FFE14D',
  correct: '#1FA87A',
  correctBg: '#E8F7F1',
  correctText: '#137856',
  wrong: '#E0475B',
  wrongBg: '#FCECEF',
  wrongText: '#B5263A',
  white: '#FFFFFF',

  // Legacy aliases for compatibility
  primary: '#1F2BB8',
  primaryLight: '#EAECF8',
  background: '#EEF0F6',
  text: '#1A1C24',
  textSecondary: '#5B6072',
  success: '#1FA87A',
  danger: '#E0475B',
};

export const LEITNER_BOX_TINTS = [
  { box: 1, fill: '#EAECF8', border: '#C5CBF0', text: '#1F2BB8', intervalLabel: '1 ngày', days: 1 },
  { box: 2, fill: '#D3D9F4', border: '#A3B0E8', text: '#1A249E', intervalLabel: '2 ngày', days: 2 },
  { box: 3, fill: '#ABB6EC', border: '#7B8CE0', text: '#131B7A', intervalLabel: '4 ngày', days: 4 },
  { box: 4, fill: '#6878D4', border: '#4657C2', text: '#FFFFFF', intervalLabel: '7 ngày', days: 7 },
  { box: 5, fill: '#1F2BB8', border: '#161F8A', text: '#FFFFFF', intervalLabel: 'Vững', days: 14 },
];

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const RADII = {
  stamp: 6,
  chip: 8,
  input: 12,
  button: 14,
  card: 16,
  flashcard: 20,
};

export const FONTS = {
  display: Platform.select({ ios: 'System', android: 'sans-serif-condensed', default: 'System' }),
  body: Platform.select({ ios: 'System', android: 'sans-serif', default: 'System' }),
  ipa: Platform.select({ ios: 'System', android: 'sans-serif', default: 'System' }),
};

export const TYPE_SCALE = {
  display: { fontSize: 40, lineHeight: 48, fontWeight: '700', letterSpacing: -0.6 },
  title: { fontSize: 28, lineHeight: 36, fontWeight: '700', letterSpacing: -0.4 },
  heading: { fontSize: 20, lineHeight: 28, fontWeight: '600' },
  body: { fontSize: 16, lineHeight: 24, fontWeight: '400' },
  bodyMedium: { fontSize: 16, lineHeight: 24, fontWeight: '500' },
  example: { fontSize: 16, lineHeight: 27, fontWeight: '400' },
  ipa: { fontSize: 15, lineHeight: 22, fontWeight: '400' },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '400' },
  captionMedium: { fontSize: 13, lineHeight: 18, fontWeight: '500' },
};

// Shadow is strictly reserved ONLY for the hero Flashcard
export const FLASHCARD_SHADOW = Platform.select({
  ios: {
    shadowColor: '#1A1C24',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.08,
    shadowRadius: 24,
  },
  android: {
    elevation: 5,
  },
  default: {
    shadowColor: '#1A1C24',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.08,
    shadowRadius: 24,
  },
});
