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

// Placeholder content, written to be replaced. Every field here is editable from
// /admin, and `banner` points at a generated stand-in image in
// public/images/projects/ — swap in a real screenshot at the same 600x316 aspect
// and nothing about the layout moves. `stats` renders as the pill on the banner.
export const featuredProjects: ProjectData[] = [
  {
    banner: userImages.projects.memoryos,
    name: 'MemoryOS',
    desc: 'A personal memory and knowledge system for capturing, organizing, and recalling what you learn.',
    tech: ['Next.js', 'TypeScript', 'Python', 'PostgreSQL'],
    github: 'https://github.com/thecodermusab',
    isUnderDevelopment: true,
    stats: 'In development',
  },
  {
    banner: userImages.projects.taskflow,
    name: 'TaskFlow',
    desc: 'A self-hosted automation runner. Describe a workflow once, then let it handle the repetitive parts on a schedule or a webhook.',
    tech: ['Python', 'FastAPI', 'React', 'Docker'],
    github: 'https://github.com/thecodermusab',
    live: 'https://github.com/thecodermusab',
    stats: 'Open source',
  },
  {
    banner: userImages.projects.mxui,
    name: 'mx-ui',
    desc: 'A small React component library — accessible primitives with sensible defaults, no styling framework required.',
    tech: ['TypeScript', 'React', 'Vite', 'CSS'],
    github: 'https://github.com/thecodermusab',
    live: 'https://github.com/thecodermusab',
    stats: 'v0.1',
  },
];

export const additionalProjects: ProjectData[] = [];

export const allProjects: ProjectData[] = [...featuredProjects, ...additionalProjects];
