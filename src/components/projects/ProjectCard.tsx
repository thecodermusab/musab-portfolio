import { FaGithub, FaExternalLinkAlt, FaLock, FaInfoCircle } from 'react-icons/fa';
import Tooltip from '../tooltip/Tooltip';
import { tooltips } from '../../data/tooltips';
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
        {banner ? (
          <img
            className="project-banner"
            src={banner}
            alt={`${name} preview`}
            width={300}
            height={158}
          />
        ) : (
          /* aria-hidden: the card heading already announces the project name, so
             repeating it here would just be noise for a screen reader. */
          <div className="project-banner project-banner-empty" aria-hidden="true">
            <span>{name}</span>
          </div>
        )}
        {stats && <span className="project-stats-badge">{stats}</span>}
      </div>
      <div className="project-info">
        <div className="project-title-row">
          <TitleTag className="project-name">
            {name}
            {isPrivate && (
              <Tooltip
                variant="card"
                text={
                  <>
                    <span className="tooltip-card-title">{tooltips.privateProject.title}</span>
                    <span className="tooltip-card-body">{tooltips.privateProject.body}</span>
                  </>
                }
              >
                <FaLock
                  className="project-status-icon project-status-icon-green"
                  role="img"
                  aria-label="Private repository"
                />
              </Tooltip>
            )}
            {isUnderDevelopment && (
              <Tooltip
                variant="card"
                text={
                  <>
                    <span className="tooltip-card-title">{tooltips.underDevelopment.title}</span>
                    <span className="tooltip-card-body">{tooltips.underDevelopment.body}</span>
                  </>
                }
              >
                <FaInfoCircle
                  className="project-status-icon project-status-icon-yellow"
                  role="img"
                  aria-label="Still under development"
                />
              </Tooltip>
            )}
          </TitleTag>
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
        <p className="project-desc">{desc}</p>
        <p className="project-tech-label">Technologies Used:</p>
        <div className="project-tech-list">
          {/* Index key: entries are owner-editable free text, so duplicates are
              possible. Re-rendered from a replaced array with no per-row state. */}
          {tech.map((t, i) => (
            <span key={i} className="project-tech-pill">
              {t}
            </span>
          ))}
        </div>
      </div>
    </article>
  );
}

export default ProjectCard;
