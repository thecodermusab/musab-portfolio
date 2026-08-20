export interface Profile {
  name: string;
  handle: string;
  role: string;
  bioLines: string[];
  location: string;
  status: { text: string; url?: string };
  email: string;
  githubUsername: string;
}

export const profile: Profile = {
  name: 'Musab Moahmed',
  handle: '@Maahir.03',
  role: 'Full Stack Developer',
  bioLines: [
    'Hi, I am a Full Stack Developer',
    'Coding is cool i guess 🤔',
    'Currently building MemoryOS',
  ],
  location: 'Turkey',
  status: { text: 'Building MemoryOS' },
  email: 'hello.muscab@gmail.com',
  githubUsername: 'thecodermusab',
};
