import type { ReactNode } from 'react';
import { FaReact, FaNodeJs, FaPython, FaGitAlt, FaGithub, FaDocker } from 'react-icons/fa';
import {
  SiNextdotjs,
  SiTypescript,
  SiJavascript,
  SiExpress,
  SiPostgresql,
  SiMongodb,
  SiTailwindcss,
  SiVercel,
  SiRedis,
  SiGraphql,
} from 'react-icons/si';
import { VscVscode } from 'react-icons/vsc';

export interface SkillItem {
  name: string;
  icon: ReactNode;
  color: string;
}

export const technologies: SkillItem[] = [
  { name: 'JavaScript', icon: <SiJavascript />, color: '#f7df1e' },
  { name: 'TypeScript', icon: <SiTypescript />, color: '#3178c6' },
  { name: 'Python', icon: <FaPython />, color: '#3776ab' },
  { name: 'React', icon: <FaReact />, color: '#61dafb' },
  { name: 'Next.js', icon: <SiNextdotjs />, color: '#ffffff' },
  { name: 'Node.js', icon: <FaNodeJs />, color: '#3c873a' },
  { name: 'Express', icon: <SiExpress />, color: '#ffffff' },
  { name: 'PostgreSQL', icon: <SiPostgresql />, color: '#336791' },
  { name: 'MongoDB', icon: <SiMongodb />, color: '#47a248' },
  { name: 'Tailwind CSS', icon: <SiTailwindcss />, color: '#38bdf8' },
  { name: 'GraphQL', icon: <SiGraphql />, color: '#e10098' },
  { name: 'Redis', icon: <SiRedis />, color: '#dc382d' },
];

export const tools: SkillItem[] = [
  { name: 'VS Code', icon: <VscVscode />, color: '#007acc' },
  { name: 'Git', icon: <FaGitAlt />, color: '#f05032' },
  { name: 'GitHub', icon: <FaGithub />, color: '#ffffff' },
  { name: 'Docker', icon: <FaDocker />, color: '#2496ed' },
  { name: 'Vercel', icon: <SiVercel />, color: '#ffffff' },
];
