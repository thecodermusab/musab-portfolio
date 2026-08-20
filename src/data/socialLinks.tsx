import type { ReactNode } from 'react';
import { FaXTwitter, FaGithub, FaInstagram, FaEnvelope } from 'react-icons/fa6';

export interface SocialLink {
  name: string;
  url: string;
  icon: ReactNode;
  color: string;
}

export const socialLinks: SocialLink[] = [
  { name: 'X', url: 'https://x.com/maahir_03', icon: <FaXTwitter />, color: '#ffffff' },
  { name: 'GitHub', url: 'https://github.com/thecodermusab', icon: <FaGithub />, color: '#ffffff' },
  {
    name: 'Instagram',
    url: 'https://www.instagram.com/maahir.03/',
    icon: <FaInstagram />,
    color: '#E1306C',
  },
  { name: 'Email', url: 'mailto:hello.muscab@gmail.com', icon: <FaEnvelope />, color: '#b3b3b3' },
];
