import {
  SoulLeavingBody,
  CyberKatana,
  CandlelightDark,
  Shy,
  BlossomBurst,
} from '../components/decorations/decorations';

const DECORATIONS_BY_WEEKDAY = [
  SoulLeavingBody, // Sunday
  CyberKatana, // Monday
  CandlelightDark, // Tuesday
  CyberKatana, // Wednesday
  CandlelightDark, // Thursday
  Shy, // Friday
  BlossomBurst, // Saturday
];

export function getTodaysDecoration() {
  return DECORATIONS_BY_WEEKDAY[new Date().getDay()];
}
