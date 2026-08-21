import type { IconType } from 'react-icons';
import { FaReact, FaNodeJs, FaPython, FaGitAlt, FaDocker, FaExternalLinkAlt } from 'react-icons/fa';
import {
  FaXTwitter,
  FaGithub,
  FaInstagram,
  FaEnvelope,
  FaLinkedin,
  FaMedium,
  FaFacebook,
  FaYoutube,
  FaTiktok,
  FaWhatsapp,
  FaThreads,
  FaReddit,
  FaPinterest,
  FaSnapchat,
  FaDiscord,
  FaTelegram,
  FaWeixin,
  FaFacebookMessenger,
  FaTwitch,
  FaTumblr,
  FaLine,
  FaViber,
} from 'react-icons/fa6';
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
  SiPython,
  SiRust,
  SiGo,
  SiPhp,
  SiRuby,
  SiSwift,
  SiKotlin,
  SiCplusplus,
  SiSharp,
  SiVuedotjs,
  SiSvelte,
  SiDjango,
  SiFlask,
  SiFastapi,
  SiSpring,
  SiLaravel,
  SiMysql,
  SiSqlite,
  SiFirebase,
  SiSupabase,
  SiFigma,
  SiLinux,
  SiRedux,
  SiPrisma,
  SiJest,
  SiVite,
  SiKuaishou,
} from 'react-icons/si';
import { VscVscode } from 'react-icons/vsc';
import { HiOutlineQuestionMarkCircle } from 'react-icons/hi2';

/**
 * Icons are stored in Firestore by NAME, because a React element is not
 * serializable. This registry is the only place a name maps to a component.
 * Adding an icon is one import plus one line here.
 */
export const iconRegistry = {
  // Social
  FaFacebook,
  FaYoutube,
  FaTiktok,
  FaWhatsapp,
  FaThreads,
  FaReddit,
  FaPinterest,
  FaSnapchat,
  FaDiscord,
  FaTelegram,
  FaWeixin,
  FaFacebookMessenger,
  FaTwitch,
  FaTumblr,
  FaLine,
  FaViber,
  SiKuaishou,
  FaXTwitter,
  FaGithub,
  FaInstagram,
  FaEnvelope,
  FaLinkedin,
  FaMedium,
  FaExternalLinkAlt,
  // Languages
  SiJavascript,
  SiTypescript,
  SiPython,
  SiRust,
  SiGo,
  SiPhp,
  SiRuby,
  SiSwift,
  SiKotlin,
  SiCplusplus,
  SiSharp,
  FaPython,
  // Frameworks & libraries
  FaReact,
  SiNextdotjs,
  SiVuedotjs,
  SiSvelte,
  SiRedux,
  FaNodeJs,
  SiExpress,
  SiDjango,
  SiFlask,
  SiFastapi,
  SiSpring,
  SiLaravel,
  SiTailwindcss,
  SiPrisma,
  SiGraphql,
  // Data
  SiPostgresql,
  SiMongodb,
  SiMysql,
  SiSqlite,
  SiRedis,
  SiFirebase,
  SiSupabase,
  // Tools & platforms
  VscVscode,
  FaGitAlt,
  FaDocker,
  SiVercel,
  SiVite,
  SiJest,
  SiFigma,
  SiLinux,
} satisfies Record<string, IconType>;

export type IconName = keyof typeof iconRegistry;

/** Names in registry order, for the admin's icon picker. */
export const iconNames = Object.keys(iconRegistry) as IconName[];

/**
 * Resolves a stored name to a component. Falls back to a neutral marker rather
 * than throwing, so a name typed before its icon was registered degrades to a
 * visible placeholder instead of a blank page.
 */
export function resolveIcon(name: string): IconType {
  return (
    (iconRegistry as Record<string, IconType | undefined>)[name] ?? HiOutlineQuestionMarkCircle
  );
}
