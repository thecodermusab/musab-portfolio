import { getPlatform, type PlatformKey } from './socialPlatforms';
import type { IconName } from './iconRegistry';

/**
 * A highlighted account or community shown above the icon-button row.
 *
 * Set `platform` and the icon and every colour come from the brand registry —
 * no hex values here. Switching platform switches the whole look, and the
 * colours stay correct in one place rather than being copied per entry.
 *
 * The optional fields cover the two shapes these cards take: a personal profile
 * uses `handle` and `verified`; a community uses `statusDot` and a tagline in
 * `subtitle`. One shape rather than two variants, so swapping between them is
 * an edit, not a rewrite.
 */
export interface FeaturedSocial {
  platform: PlatformKey;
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
}

/** Resolved shape the component consumes, with the brand preset applied. */
export interface ResolvedFeaturedSocial extends FeaturedSocial {
  icon: IconName;
  iconBackground: string;
  iconColor: string;
  buttonColor: string;
  buttonTextColor: string;
}

export function resolveFeaturedSocial(item: FeaturedSocial): ResolvedFeaturedSocial {
  const brand = getPlatform(item.platform);
  return {
    ...item,
    icon: brand.icon,
    iconBackground: brand.fill,
    iconColor: brand.onFill,
    buttonColor: brand.fill,
    buttonTextColor: brand.onFill,
  };
}

/* Two is the cap — see FeaturedSocials.tsx. To swap one out, change `platform`
   to any key in socialPlatforms and update the title, subtitle and URL. */
export const featuredSocials: FeaturedSocial[] = [
  {
    platform: 'x',
    title: 'Musab Moahmed',
    subtitle: '@maahir_03',
    verified: false,
    statusDot: '',
    buttonLabel: 'Follow',
    buttonUrl: 'https://x.com/maahir_03',
  },
  {
    platform: 'instagram',
    title: 'Musab Moahmed',
    subtitle: '@maahir.03',
    verified: false,
    statusDot: '',
    buttonLabel: 'Follow',
    buttonUrl: 'https://www.instagram.com/maahir.03/',
  },
];
