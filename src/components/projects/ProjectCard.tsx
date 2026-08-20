import { FaGithub, FaExternalLinkAlt } from 'react-icons/fa';
import type { ProjectData } from '../../data/projects';
import './Projects.css';

interface ProjectCardProps extends ProjectData {
  /** Heading level for the card title. h3 on the home page (nested under the
   *  "My Projects" h2); h2 on /projects, where the page h1 is the only heading above it. */
  titleAs?: 'h2' | 'h3';
}

function ProjectCard({
  banner,
  name,
  desc,
  tech,
  github,
  live,
  isUnderDevelopment,
  isPrivate,
  stats,
  titleAs = 'h3',
}: ProjectCardProps) {
  const TitleTag = titleAs;
  return (
    <article className="project-card">
      <div className="project-banner-wrap">
        <img
          className="project-banner"
          src={banner}
          alt={`${name} preview`}
          width={300}
          height={158}
        />
        {stats && <span className="project-stats-badge">{stats}</span>}
      </div>
      <div className="project-info">
        <div className="project-title-row">
          <TitleTag className="project-name">{name}</TitleTag>
          <div className="project-links">
            {live && (
              <a href={live} target="_blank" rel="noreferrer" className="project-link-btn">
                <FaExternalLinkAlt /> Live
              </a>
            )}
            <a href={github} target="_blank" rel="noreferrer" className="project-link-btn">
              <FaGithub /> GitHub
            </a>
          </div>
        </div>
        {isUnderDevelopment && <span className="project-badge">Under development</span>}
        {isPrivate && <span className="project-badge">Private project</span>}
        <p className="project-desc">{desc}</p>
        <p className="project-tech-label">Technologies Used:</p>
        <div className="project-tech-list">
          {tech.map((t) => (
            <span key={t} className="project-tech-pill">
              {t}
            </span>
          ))}
        </div>
      </div>
    </article>
  );
}

export default ProjectCard;
