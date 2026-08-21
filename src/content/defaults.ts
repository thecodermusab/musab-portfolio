import { profile } from '../data/profile';
import { socialLinks } from '../data/socialLinks';
import { technologies, tools } from '../data/skills';
import { featuredProjects, additionalProjects } from '../data/projects';
import { experienceEntries } from '../data/experience';
import { usesData } from '../data/uses';
import { featuredSocials } from '../data/featuredSocials';
import type { SiteContent } from './types';

/**
 * The content compiled into the bundle. Firestore overrides these at runtime;
 * with no Firestore (or an empty one) the site renders exactly these, which is
 * why it still works with no Firebase configuration at all.
 */
export const defaultContent: SiteContent = {
  profile,
  socialLinks: { items: socialLinks },
  skills: { technologies, tools },
  projects: { featured: featuredProjects, additional: additionalProjects },
  experience: { items: experienceEntries },
  uses: { categories: usesData },
  featuredSocials: { items: featuredSocials },
};
