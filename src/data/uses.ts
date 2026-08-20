export interface UsesItem {
  label: string;
  name: string;
  link?: string;
}

export interface UsesCategory {
  category: string;
  items: UsesItem[];
}

export const usesData: UsesCategory[] = [
  {
    category: 'Software',
    items: [
      { label: 'Editor', name: 'VS Code', link: 'https://code.visualstudio.com' },
      { label: 'Language', name: 'Python', link: 'https://www.python.org' },
      { label: 'Framework', name: 'Next.js', link: 'https://nextjs.org' },
      { label: 'Language', name: 'JavaScript' },
      { label: 'Version Control', name: 'Git', link: 'https://git-scm.com' },
      { label: 'Hosting', name: 'GitHub', link: 'https://github.com' },
      { label: 'Deployment', name: 'Vercel', link: 'https://vercel.com' },
      { label: 'Terminal', name: 'iTerm2', link: 'https://iterm2.com' },
      { label: 'Containers', name: 'Docker', link: 'https://www.docker.com' },
    ],
  },
  {
    category: 'Hardware',
    items: [{ label: 'Laptop', name: 'MacBook Pro (M5 Pro)' }],
  },
];
