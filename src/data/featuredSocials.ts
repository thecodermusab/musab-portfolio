import type { IconName } from './iconRegistry';

/**
 * A highlighted account or community shown above the icon-button row.
 *
 * Deliberately one shape for every platform rather than a per-platform variant.
 * An X profile card and a Discord server card differ only in which optional
 * fields they fill: a profile uses `handle` and `verified`, a community uses
 * `tagline` and `statusDot`. The owner asked to be able to swap these later, so
 * changing X for Discord has to be data they edit, not code someone rewrites.
 */
export interface FeaturedSocial {
  /** Icon shown in the square tile, resolved through the icon registry. */
  icon: IconName;
  /** Tile background. Brand marks need their own plate to stay legible. */
  iconBackground: string;
  iconColor: string;
  /** Bold first line — a person's name or a community's name. */
  title: string;
  /** Second line. Either an @handle or a short description. */
  subtitle: string;
  /** Blue check after the title. */
  verified: boolean;
  /** Coloured dot before the subtitle. Empty string renders no dot. */
  statusDot: string;
  buttonLabel: string;
  buttonUrl: string;
  /** Button fill. Empty string uses the default bordered treatment. */
  buttonColor: string;
  /** Text colour for a filled button. A white X button needs black text; the
   *  Instagram gradient needs white. Empty string inherits the default. */
  buttonTextColor: string;
}

/** Two is the deliberate cap — see FeaturedSocials.tsx. */
export const featuredSocials: FeaturedSocial[] = [
  {
    icon: 'FaXTwitter',
    iconBackground: '#000000',
    iconColor: '#ffffff',
    title: 'Musab Moahmed',
    subtitle: '@maahir_03',
    verified: false,
    statusDot: '',
    buttonLabel: 'Follow',
    buttonUrl: 'https://x.com/maahir_03',
    // X's brand colour is black, which is invisible against this page. Their own
    // dark-theme Follow button is white on black, so that is what is used here.
    buttonColor: '#ffffff',
    buttonTextColor: '#000000',
  },
  {
    icon: 'FaInstagram',
    iconBackground: 'linear-gradient(45deg, #f09433, #e6683c, #dc2743, #cc2366, #bc1888)',
    iconColor: '#ffffff',
    title: 'Musab Moahmed',
    subtitle: '@maahir.03',
    verified: false,
    statusDot: '',
    buttonLabel: 'Follow',
    buttonUrl: 'https://www.instagram.com/maahir.03/',
    buttonColor: 'linear-gradient(45deg, #f09433, #e6683c, #dc2743, #cc2366, #bc1888)',
    buttonTextColor: '#ffffff',
  },
];
