import SectionTitle from '../sectionTitle/SectionTitle';
import type { SkillItem } from '../../data/skills';
import { useContent } from '../../contexts/ContentContext';
import { resolveIcon } from '../../data/iconRegistry';
import './SkillSection.css';

function MarqueeRow({ items, reverse }: { items: SkillItem[]; reverse?: boolean }) {
  const doubled = [...items, ...items];
  return (
    <div className="marquee-row">
      <div className={`marquee-track${reverse ? ' marquee-reverse' : ''}`}>
        {doubled.map((item, i) => {
          const Icon = resolveIcon(item.icon);
          return (
            <span
              key={`${item.name}-${i}`}
              className="skill-pill"
              aria-hidden={i >= items.length ? true : undefined}
            >
              {/* The brand colour is on the icon only. Tinting the label too
                  drops several of them well below readable contrast on this
                  background -- Node's green and Python's yellow especially. */}
              <Icon style={{ color: item.color }} />
              <span className="skill-name">{item.name}</span>
            </span>
          );
        })}
      </div>
    </div>
  );
}

function SkillSection() {
  const { skills } = useContent().content;
  return (
    <section className="skill-section container">
      <SectionTitle as="h2">My Skills</SectionTitle>
      <MarqueeRow items={skills.technologies} />
      <MarqueeRow items={skills.tools} reverse />
    </section>
  );
}

export default SkillSection;
