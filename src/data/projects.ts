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

// Add your projects here. `banner` points at an image in public/images/projects/.
// Optional flags: live, isUnderDevelopment, isPrivate, stats.
export const featuredProjects: ProjectData[] = [
  {
    banner: userImages.projects.project1,
    name: 'MemoryOS',
    desc: 'A personal memory and knowledge system for capturing, organizing, and recalling what you learn.',
    tech: ['Next.js', 'TypeScript', 'Python', 'PostgreSQL'],
    github: 'https://github.com/thecodermusab',
    isUnderDevelopment: true,
  },
];

export const additionalProjects: ProjectData[] = [];

export const allProjects: ProjectData[] = [...featuredProjects, ...additionalProjects];
