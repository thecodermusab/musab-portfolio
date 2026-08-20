import type { Profile } from '../data/profile';
import type { SocialLink } from '../data/socialLinks';
import type { SkillItem } from '../data/skills';
import type { ProjectData } from '../data/projects';
import type { ExperienceEntry } from '../data/experience';
import type { UsesCategory } from '../data/uses';

/** One Firestore document per section, under the `content` collection. */
export interface SiteContent {
  profile: Profile;
  socialLinks: { items: SocialLink[] };
  skills: { technologies: SkillItem[]; tools: SkillItem[] };
  projects: { featured: ProjectData[]; additional: ProjectData[] };
  experience: { items: ExperienceEntry[] };
  uses: { categories: UsesCategory[] };
}

export type SectionKey = keyof SiteContent;

export const SECTION_KEYS = [
  'profile',
  'socialLinks',
  'skills',
  'projects',
  'experience',
  'uses',
] as const satisfies readonly SectionKey[];
