import { FaGithub, FaExternalLinkAlt } from 'react-icons/fa';
import type { ProjectData } from '../../data/projects';
import './Projects.css';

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
}: ProjectData) {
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
          <h3 className="project-name">{name}</h3>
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
