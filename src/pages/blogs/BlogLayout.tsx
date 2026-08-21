import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { usePageMeta } from '../../hooks/usePageMeta';
import SectionTitle from '../../components/sectionTitle/SectionTitle';
import { posts as compiledPosts } from '../../data/posts';
import { fetchPublishedPosts } from '../../firebase/postsService';
import './BlogLayout.css';

interface Entry {
  slug: string;
  title: string;
  desc: string;
}

function BlogLayout() {
  usePageMeta('Blog — Musab Moahmed');
  // Seeded with the posts that are React files, so the list is never empty on
  // first paint and still works with no Firebase configuration at all.
  const [entries, setEntries] = useState<Entry[]>(compiledPosts);

  useEffect(() => {
    let cancelled = false;
    fetchPublishedPosts()
      .then((written) => {
        if (cancelled || written.length === 0) return;
        const fromEditor = written.map((p) => ({
          slug: `/blogs/${p.slug}`,
          title: p.title,
          desc: p.desc,
        }));
        // A slug written in the editor wins over a compiled entry of the same
        // name, so replacing an old post does not list it twice.
        const seen = new Set(fromEditor.map((p) => p.slug));
        setEntries([...fromEditor, ...compiledPosts.filter((p) => !seen.has(p.slug))]);
      })
      .catch(() => {
        /* The compiled list is already in state; a failed read leaves it. */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className="container blog-list-page">
      <SectionTitle as="h1">Blog</SectionTitle>
      <div className="blog-list">
        {entries.map((post) => (
          <Link key={post.slug} to={post.slug} className="blog-list-card">
            <h2 className="blog-list-title">{post.title}</h2>
            <p className="blog-list-desc">{post.desc}</p>
          </Link>
        ))}
      </div>
    </main>
  );
}

export default BlogLayout;
