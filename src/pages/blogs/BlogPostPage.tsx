import { useEffect, useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { usePageMeta } from '../../hooks/usePageMeta';
import BlogLayoutContainer from '../../components/blogs/BlogLayoutContainer';
import { BlockRenderer } from '../../blog/BlockRenderer';
import '../../blog/blocks';
import { fetchPost } from '../../firebase/postsService';
import type { BlogPost } from '../../data/blogBlocks';

/** Renders a post written in /admin. Posts that predate the editor are still
 *  their own React files with their own routes; this handles the rest. */
function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'missing'>('loading');

  useEffect(() => {
    let cancelled = false;
    if (!slug) {
      setState('missing');
      return;
    }
    fetchPost(slug)
      .then((p) => {
        if (cancelled) return;
        // A draft reads as missing rather than as an error: the rules deny it,
        // and telling a visitor a hidden post exists is itself a leak.
        if (p && p.published) {
          setPost(p);
          setState('ready');
        } else {
          setState('missing');
        }
      })
      .catch(() => !cancelled && setState('missing'));
    return () => {
      cancelled = true;
    };
  }, [slug]);

  usePageMeta(post ? `${post.title} — Musab Moahmed` : 'Blog — Musab Moahmed', post?.desc);

  if (state === 'loading') return null;
  if (state === 'missing' || !post) return <Navigate to="/blogs" replace />;

  return (
    <BlogLayoutContainer>
      <header className="blog-article-header">
        <h1 className="blog-article-title">{post.title}</h1>
        {post.desc && <p className="blog-article-desc">{post.desc}</p>}
      </header>
      <div className="blog-body">
        <BlockRenderer blocks={post.blocks} />
      </div>
    </BlogLayoutContainer>
  );
}

export default BlogPostPage;
