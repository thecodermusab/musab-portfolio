import { HiChevronDown } from 'react-icons/hi2';
import { resolveIcon } from '../../data/iconRegistry';
import type { ExperienceLink } from '../../data/experience';
import './Experience.css';

interface ExperienceCardProps {
  logoUrl: string;
  company: string;
  links?: ExperienceLink[];
  status: 'present' | 'past' | 'future';
  role: string;
  dates: string;
  description: string[];
  isExpanded: boolean;
  onToggle: () => void;
}

const STATUS_LABEL: Record<ExperienceCardProps['status'], string> = {
  present: 'Active',
  past: 'Done',
  future: 'Upcoming',
};

function ExperienceCard({
  logoUrl,
  company,
  links = [],
  status,
  role,
  dates,
  description,
  isExpanded,
  onToggle,
}: ExperienceCardProps) {
  return (
    <div className="experience-card">
      <div className={`experience-dot experience-dot-${status}`} />
      {/* Wrapper plus image, matching the supplied spec: the wrapper carries the
          plate colour and outer radius, the image sits inside it with its own. */}
      <span className="experience-logo">
        <img className="experience-logo-img" src={logoUrl} alt={company} width={40} height={40} />
      </span>
      <div className="experience-body">
        <div className="experience-header">
          <span className="experience-company">{company}</span>
          <span className={`experience-status experience-status-${status}`}>
            <span className="experience-status-dot" aria-hidden="true" />
            {STATUS_LABEL[status]}
          </span>
          {/* Index keys throughout this card: every field is owner-editable and
              starts empty on a new item, so none is unique. These lists are
              re-rendered from a replaced array and hold no per-row state. */}
          {links.map((link, i) => {
            const Icon = resolveIcon(link.icon);
            return (
              <a
                key={i}
                href={link.url}
                target="_blank"
                rel="noreferrer"
                className="experience-link"
                aria-label={link.label}
              >
                <Icon />
              </a>
            );
          })}
        </div>
        <p className="experience-role">{role}</p>
      </div>

      {/* Dates and the disclosure share one control on the right of the row.
          The accessible name says which entry it belongs to — "Dec 2025 - Now"
          alone does not identify a row out of visual context. */}
      <button
        type="button"
        className="experience-toggle"
        onClick={onToggle}
        aria-expanded={isExpanded}
        aria-label={`${company}, ${dates} — ${isExpanded ? 'hide' : 'show'} details`}
      >
        <span className="experience-dates">{dates}</span>
        <HiChevronDown aria-hidden="true" className={isExpanded ? 'experience-chevron-open' : ''} />
      </button>

      {/* A direct child of the card, not of .experience-body — `grid-area: desc`
          only applies to the grid's own children, and nesting it inside the body
          pinned it to the body column instead of starting under the logo. */}
      <div
        className={`experience-desc-wrap${isExpanded ? ' experience-desc-open' : ''}`}
        inert={!isExpanded}
      >
        <ul className="experience-desc">
          {description.map((line, i) => (
            <li key={i}>{line}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default ExperienceCard;
