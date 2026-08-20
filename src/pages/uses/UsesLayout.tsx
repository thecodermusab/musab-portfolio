import { usePageMeta } from '../../hooks/usePageMeta';
import SectionTitle from '../../components/sectionTitle/SectionTitle';
import { usesData } from '../../data/uses';

function UsesLayout() {
  usePageMeta('Uses — Musab Moahmed');

  return (
    <main className="container" style={{ marginTop: 'var(--space-24)' }}>
      <SectionTitle as="h1">/uses</SectionTitle>
      {usesData.map((category) => (
        <div key={category.category} style={{ marginBottom: 'var(--space-16)' }}>
          <h2 style={{ color: 'var(--text-primary)', marginBottom: 'var(--space-6)' }}>
            {category.category}
          </h2>
          <ul style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            {category.items.map((item) => (
              <li key={item.name} style={{ color: 'var(--text-secondary)' }}>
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
