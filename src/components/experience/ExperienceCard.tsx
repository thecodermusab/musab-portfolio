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
      <img className="experience-logo" src={logoUrl} alt={company} width={40} height={40} />
      <div className="experience-body">
        <div className="experience-header">
          <span className="experience-company">{company}</span>
          <span className={`experience-status experience-status-${status}`}>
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
        <button className="experience-toggle" onClick={onToggle} aria-expanded={isExpanded}>
          {dates} <HiChevronDown className={isExpanded ? 'experience-chevron-open' : ''} />
        </button>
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
    </div>
  );
}

export default ExperienceCard;
