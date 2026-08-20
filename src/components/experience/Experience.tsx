import { useState } from 'react';
import SectionTitle from '../sectionTitle/SectionTitle';
import ExperienceCard from './ExperienceCard';
import Calendar from '../calendar/Calendar';
import { useContent } from '../../contexts/ContentContext';
import './Experience.css';

function Experience() {
  const { experience } = useContent().content;
  const [expandedIdx, setExpandedIdx] = useState<number | null>(0);

  return (
    <section className="experience-section container">
      <SectionTitle as="h2">Work Experience</SectionTitle>
      <div className="experience-timeline">
        {experience.items.map((entry, i) => (
          <ExperienceCard
            key={entry.company}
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
