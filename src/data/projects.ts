import { userImages } from './images';

export interface ProjectData {
  banner: string;
  name: string;
  desc: string;
  tech: string[];
  github: string;
  live?: string;
  isUnderDevelopment?: boolean;
  isPrivate?: boolean;
  stats?: string;
}

export const featuredProjects: ProjectData[] = [
  {
    banner: userImages.projects.project1,
    name: 'MemoryOS',
    desc: 'A personal memory and knowledge system for capturing, organizing, and recalling what you learn.',
    tech: ['Next.js', 'TypeScript', 'Python', 'PostgreSQL'],
    github: 'https://github.com/thecodermusab',
    isUnderDevelopment: true,
  },
  {
    banner: userImages.projects.project2,
    name: 'DevBoard',
    desc: 'Example project — replace with a real one. A personal dashboard for tracking tasks and habits.',
    tech: ['Next.js', 'Node.js', 'JavaScript'],
    github: 'https://github.com/thecodermusab',
  },
  {
    banner: userImages.projects.project3,
    name: 'PyAutomate',
    desc: 'Example project — replace with a real one. A small Python CLI toolkit for automating repetitive tasks.',
    tech: ['Python'],
    github: 'https://github.com/thecodermusab',
  },
];

export const additionalProjects: ProjectData[] = [];

export const allProjects: ProjectData[] = [...featuredProjects, ...additionalProjects];
