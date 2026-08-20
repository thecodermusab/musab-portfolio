import type { IconName } from './iconRegistry';

export interface ExperienceLink {
  url: string;
  icon: IconName;
  label: string;
}

export interface ExperienceEntry {
  company: string;
  role: string;
  dates: string;
  status: 'present' | 'past' | 'future';
  logoUrl: string;
  description: string[];
  links?: ExperienceLink[];
}

export const experienceEntries: ExperienceEntry[] = [
  {
    company: 'MemoryOS',
    role: 'Founder & Developer',
    dates: 'Present',
    status: 'present',
    logoUrl: '/images/profile/avatar.png',
    description: [
      'Designing and building a personal memory and knowledge system from the ground up.',
      'Working across the stack with Next.js, TypeScript, and Python.',
    ],
    links: [
      {
        url: 'https://github.com/thecodermusab',
        icon: 'FaExternalLinkAlt',
        label: 'MemoryOS on GitHub',
      },
    ],
  },
];
