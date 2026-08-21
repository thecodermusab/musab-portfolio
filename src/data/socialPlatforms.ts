import type { IconName } from './iconRegistry';

/**
 * Brand presets for the social platforms.
 *
 * Naming a platform is enough — the icon and every colour come with it, so a
 * card or link never has to carry a hex value. That keeps brand colours correct
 * in one place instead of copied per entry, and switching platform switches the
 * whole look.
 *
 * `fill` is what the platform actually uses. `onFill` is the text colour that
 * stays legible on it, which is not always white: Snapchat's yellow needs black
 * text, and X's brand black is invisible on this page, so its card follows X's
 * own dark-theme convention of a white button with dark text.
 */
export interface SocialPlatform {
  label: string;
  icon: IconName;
  /** Button and tile fill. May be a gradient. */
  fill: string;
  /** Text/icon colour that stays readable on `fill`. */
  onFill: string;
  /** Monochrome mark colour, for the small icon-only buttons on a dark page. */
  mark: string;
}

const INSTAGRAM_GRADIENT = 'linear-gradient(45deg, #f09433, #e6683c, #dc2743, #cc2366, #bc1888)';
const MESSENGER_GRADIENT = 'linear-gradient(45deg, #00B2FF, #006AFF, #FF5E3A)';

export const socialPlatforms = {
  facebook: {
    label: 'Facebook',
    icon: 'FaFacebook',
    fill: '#1877F2',
    onFill: '#ffffff',
    mark: '#1877F2',
  },
  instagram: {
    label: 'Instagram',
    icon: 'FaInstagram',
    fill: INSTAGRAM_GRADIENT,
    onFill: '#ffffff',
    mark: '#E1306C',
  },
  youtube: {
    label: 'YouTube',
    icon: 'FaYoutube',
    fill: '#FF0000',
    onFill: '#ffffff',
    mark: '#FF0000',
  },
  // TikTok's mark is black; on this background it reads as white.
  tiktok: {
    label: 'TikTok',
    icon: 'FaTiktok',
    fill: '#000000',
    onFill: '#ffffff',
    mark: '#ffffff',
  },
  whatsapp: {
    label: 'WhatsApp',
    icon: 'FaWhatsapp',
    fill: '#25D366',
    onFill: '#ffffff',
    mark: '#25D366',
  },
  // X's brand colour is black, which vanishes here. Its own dark theme uses a
  // white button with dark text, so that is what the fill describes.
  x: { label: 'X', icon: 'FaXTwitter', fill: '#ffffff', onFill: '#000000', mark: '#ffffff' },
  threads: {
    label: 'Threads',
    icon: 'FaThreads',
    fill: '#ffffff',
    onFill: '#000000',
    mark: '#ffffff',
  },
  reddit: {
    label: 'Reddit',
    icon: 'FaReddit',
    fill: '#FF4500',
    onFill: '#ffffff',
    mark: '#FF4500',
  },
  linkedin: {
    label: 'LinkedIn',
    icon: 'FaLinkedin',
    fill: '#0A66C2',
    onFill: '#ffffff',
    mark: '#0A66C2',
  },
  pinterest: {
    label: 'Pinterest',
    icon: 'FaPinterest',
    fill: '#BD081C',
    onFill: '#ffffff',
    mark: '#BD081C',
  },
  // Snapchat yellow is the one fill that needs dark text.
  snapchat: {
    label: 'Snapchat',
    icon: 'FaSnapchat',
    fill: '#FFFC00',
    onFill: '#000000',
    mark: '#FFFC00',
  },
  discord: {
    label: 'Discord',
    icon: 'FaDiscord',
    fill: '#5865F2',
    onFill: '#ffffff',
    mark: '#5865F2',
  },
  telegram: {
    label: 'Telegram',
    icon: 'FaTelegram',
    fill: '#26A5E4',
    onFill: '#ffffff',
    mark: '#26A5E4',
  },
  wechat: {
    label: 'WeChat',
    icon: 'FaWeixin',
    fill: '#07C160',
    onFill: '#ffffff',
    mark: '#07C160',
  },
  messenger: {
    label: 'Messenger',
    icon: 'FaFacebookMessenger',
    fill: MESSENGER_GRADIENT,
    onFill: '#ffffff',
    mark: '#00B2FF',
  },
  twitch: {
    label: 'Twitch',
    icon: 'FaTwitch',
    fill: '#9146FF',
    onFill: '#ffffff',
    mark: '#9146FF',
  },
  tumblr: {
    label: 'Tumblr',
    icon: 'FaTumblr',
    fill: '#36465D',
    onFill: '#ffffff',
    mark: '#8CA4C0',
  },
  line: { label: 'Line', icon: 'FaLine', fill: '#06C755', onFill: '#ffffff', mark: '#06C755' },
  viber: { label: 'Viber', icon: 'FaViber', fill: '#7360F2', onFill: '#ffffff', mark: '#7360F2' },
  kuaishou: {
    label: 'Kuaishou',
    icon: 'SiKuaishou',
    fill: '#FF4906',
    onFill: '#ffffff',
    mark: '#FF4906',
  },
  github: {
    label: 'GitHub',
    icon: 'FaGithub',
    fill: '#ffffff',
    onFill: '#000000',
    mark: '#ffffff',
  },
  email: {
    label: 'Email',
    icon: 'FaEnvelope',
    fill: '#1a1b1c',
    onFill: '#ffffff',
    mark: '#b3b3b3',
  },
} satisfies Record<string, SocialPlatform>;

/** `satisfies` above keeps this a literal union rather than a widened string,
 *  so a typo in a platform name is a compile error, not a blank card. */
export type PlatformKey = keyof typeof socialPlatforms;

export function getPlatform(key: PlatformKey): SocialPlatform {
  return socialPlatforms[key];
}
