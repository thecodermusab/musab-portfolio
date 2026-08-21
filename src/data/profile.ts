export interface Profile {
  name: string;
  handle: string;
  role: string;
  bioLines: string[];
  location: string;
  status: { text: string; url?: string };
  email: string;
  githubUsername: string;
  githubUrl: string;
  /** Tooltip on the navbar's open-source button. */
  starTooltip: string;
}

export const profile: Profile = {
  name: 'Musab Moahmed',
  handle: '@Maahir.03',
  role: 'Full Stack Developer',
  // `**text**` renders bold — see src/utils/inlineText.tsx. Editable as plain
  // text in /admin, so the emphasis has to live in the string itself.
  bioLines: [
    'Hi, I am a **Full Stack Developer** based in **Turkey**',
    'Building **MemoryOS**, a personal memory system for the things you learn',
    'Always **shipping**, **learning**, and turning ideas into things people use',
  ],
  location: 'Turkey',
  status: { text: 'Building MemoryOS' },
  email: 'hello.muscab@gmail.com',
  githubUsername: 'thecodermusab',
  // Points at the profile until this portfolio's own repo is published.
  githubUrl: 'https://github.com/thecodermusab',
  starTooltip: 'please give a start',
};
