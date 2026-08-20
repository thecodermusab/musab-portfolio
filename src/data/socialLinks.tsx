import type { IconName } from './iconRegistry';

export interface SocialLink {
  name: string;
  url: string;
  icon: IconName;
  color: string;
}

export const socialLinks: SocialLink[] = [
  { name: 'X', url: 'https://x.com/maahir_03', icon: 'FaXTwitter', color: '#ffffff' },
  { name: 'GitHub', url: 'https://github.com/thecodermusab', icon: 'FaGithub', color: '#ffffff' },
  {
    name: 'Instagram',
    url: 'https://www.instagram.com/maahir.03/',
    icon: 'FaInstagram',
    color: '#E1306C',
  },
  { name: 'Email', url: 'mailto:hello.muscab@gmail.com', icon: 'FaEnvelope', color: '#b3b3b3' },
];
