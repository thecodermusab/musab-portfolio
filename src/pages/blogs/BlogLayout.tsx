import { Link } from 'react-router-dom';
import { usePageMeta } from '../../hooks/usePageMeta';
import SectionTitle from '../../components/sectionTitle/SectionTitle';
import { posts } from '../../data/posts';

function BlogLayout() {
  usePageMeta('Blog — Musab Moahmed');

  return (
    <main className="container" style={{ marginTop: 'var(--space-24)' }}>
      <SectionTitle as="h1">Blog</SectionTitle>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-10)' }}>
        {posts.map((post) => (
          <Link
            key={post.slug}
            to={post.slug}
            style={{
              display: 'block',
              border: '1px solid var(--border-default)',
              borderRadius: 'var(--radius-lg)',
              padding: 'var(--space-10)',
              color: 'var(--text-primary)',
            }}
          >
            <h2 style={{ marginBottom: 'var(--space-3)', fontSize: 'var(--text-lg)' }}>
              {post.title}
            </h2>
            <p style={{ color: 'var(--text-secondary)' }}>{post.desc}</p>
          </Link>
        ))}
      </div>
    </main>
  );
}

export default BlogLayout;
