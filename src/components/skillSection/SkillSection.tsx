import SectionTitle from '../sectionTitle/SectionTitle';
import { technologies, tools, type SkillItem } from '../../data/skills';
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
              style={{ color: item.color }}
              aria-hidden={i >= items.length ? true : undefined}
            >
              <Icon /> {item.name}
            </span>
          );
        })}
      </div>
    </div>
  );
}

function SkillSection() {
  return (
    <section className="skill-section container">
      <SectionTitle as="h2">My Skills</SectionTitle>
      <MarqueeRow items={technologies} />
      <MarqueeRow items={tools} reverse />
    </section>
  );
}

export default SkillSection;
