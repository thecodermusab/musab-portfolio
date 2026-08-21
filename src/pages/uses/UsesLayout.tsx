import { usePageMeta } from '../../hooks/usePageMeta';
import SectionTitle from '../../components/sectionTitle/SectionTitle';
import { useContent } from '../../contexts/ContentContext';

function UsesLayout() {
  usePageMeta('Uses — Musab Moahmed');
  const { uses } = useContent().content;

  return (
    <main className="container" style={{ marginTop: 'var(--space-24)' }}>
      <SectionTitle as="h1">/uses</SectionTitle>
      {/* Index keys: category and item names are owner-editable and start empty
          on a new entry, so neither is unique. These lists are re-rendered from
          a replaced array and hold no per-row state. */}
      {uses.categories.map((category, ci) => (
        <div key={ci} style={{ marginBottom: 'var(--space-16)' }}>
          <h2 style={{ color: 'var(--text-primary)', marginBottom: 'var(--space-6)' }}>
            {category.category}
          </h2>
          <ul style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            {category.items.map((item, ii) => (
              <li key={ii} style={{ color: 'var(--text-secondary)' }}>
                <strong style={{ color: 'var(--text-primary)' }}>{item.label}:</strong>{' '}
                {item.link ? (
                  <a
                    href={item.link}
                    target="_blank"
                    rel="noreferrer"
                    style={{ color: 'var(--accent-blue)' }}
                  >
                    {item.name}
                  </a>
                ) : (
                  item.name
                )}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </main>
  );
}

export default UsesLayout;
