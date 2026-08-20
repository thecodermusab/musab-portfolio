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

// Add your projects here. `banner` points at an image in public/images/projects/
// (registered in ./images as `userImages.projects`). Leaving `banner` empty renders
// a labelled placeholder on the card, so a project without a screenshot still looks
// deliberate — drop a real image in public/images/projects/ and point `banner` at it.
// Optional flags: live, isUnderDevelopment, isPrivate, stats.
export const featuredProjects: ProjectData[] = [
  {
    banner: '',
    name: 'MemoryOS',
    desc: 'A personal memory and knowledge system for capturing, organizing, and recalling what you learn.',
    tech: ['Next.js', 'TypeScript', 'Python', 'PostgreSQL'],
    github: 'https://github.com/thecodermusab',
    isUnderDevelopment: true,
  },
];

export const additionalProjects: ProjectData[] = [];

export const allProjects: ProjectData[] = [...featuredProjects, ...additionalProjects];
