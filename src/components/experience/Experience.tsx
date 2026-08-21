import { useState } from 'react';
import SectionTitle from '../sectionTitle/SectionTitle';
import ExperienceCard from './ExperienceCard';
import Calendar from '../calendar/Calendar';
import { useContent } from '../../contexts/ContentContext';
import './Experience.css';

function Experience() {
  const { experience } = useContent().content;
  // Starts collapsed: the resting state of the section is every row closed.
  const [expandedIdx, setExpandedIdx] = useState<number | null>(null);

  return (
    <section className="experience-section container">
      <SectionTitle as="h2">Work Experience</SectionTitle>
      <div className="experience-timeline">
        {/* Index key: company is owner-editable, starts empty on a new entry, and
            two roles at one employer is normal — so it is not unique. The
            expanded row is already tracked by index in this component's state,
            which is the identity that matters here. */}
        {experience.items.map((entry, i) => (
          <ExperienceCard
            key={i}
            {...entry}
            isExpanded={expandedIdx === i}
            onToggle={() => setExpandedIdx(expandedIdx === i ? null : i)}
          />
        ))}
      </div>
      <Calendar />
    </section>
  );
}

export default Experience;
