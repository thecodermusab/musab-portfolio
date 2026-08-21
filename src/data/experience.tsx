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
  // Placeholder entry, as the owner asked — replace it from /admin. `dates` is
  // free text rather than a parsed range, so any format reads fine.
  {
    company: 'Freelance',
    role: 'Full Stack Developer',
    dates: 'Jan 2025 - Sep 2025',
    status: 'past',
    logoUrl: '/images/profile/avatar.png',
    description: [
      'Built and shipped web applications for small teams, front to back.',
      'Worked mainly in React, Next.js and Python.',
    ],
    links: [
      {
        url: 'https://github.com/thecodermusab',
        icon: 'FaExternalLinkAlt',
        label: 'Freelance work on GitHub',
      },
    ],
  },
];
