import { useCallback, useEffect, useState } from 'react';
import { HiOutlinePlus, HiOutlineTrash } from 'react-icons/hi2';
import { TextField, TextAreaField, CheckboxField } from '../../../components/admin/Field';
import { SaveBar } from './SaveBar';
import type { BlogPost } from '../../../data/blogBlocks';
import { ArticleEditor } from '../../../blog/ArticleEditor';
import '../../../blog/blocks';
import { deletePost, fetchAllPosts, savePost, toSlug } from '../../../firebase/postsService';
import type { SectionStatus } from './useSectionEditor';

const emptyPost = (): BlogPost => ({
  slug: '',
  title: '',
  desc: '',
  published: false,
  blocks: [],
});

export function BlogEditor() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [draft, setDraft] = useState<BlogPost | null>(null);
  const [status, setStatus] = useState<SectionStatus>('idle');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      setPosts(await fetchAllPosts());
    } catch {
      /* An unreadable list leaves the previous one in place rather than
         clearing the editor out from under whatever is being written. */
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const save = async () => {
    if (!draft) return;
    // The slug is the document id, so an empty one would write to a path the
    // owner did not mean. Derive it from the title when it is blank.
    const slug = draft.slug || toSlug(draft.title);
    if (!slug) {
      setStatus('error');
      return;
    }
    setStatus('saving');
    try {
      const firstParagraph = draft.blocks.find(
        (b) => b.type === 'paragraph' && typeof b.data.text === 'string' && b.data.text.trim(),
      );
      const desc =
        draft.desc.trim() ||
        (typeof firstParagraph?.data.text === 'string'
          ? firstParagraph.data.text.slice(0, 160)
          : '');
      const next = { ...draft, slug, desc };
      await savePost(next);
      setDraft(next);
      await load();
      setStatus('saved');
    } catch (error) {
      console.error('Saving the post failed.', error);
      setStatus('error');
    }
  };

  const remove = async (slug: string) => {
    setStatus('saving');
    try {
      await deletePost(slug);
      if (draft?.slug === slug) setDraft(null);
      await load();
      setStatus('saved');
    } catch (error) {
      console.error('Deleting the post failed.', error);
      setStatus('error');
    }
  };

  if (loading) return <p className="admin-notice">Loading posts…</p>;

  return (
    <>
      {/* Post list */}
      <div className="admin-list admin-list-compact">
        {posts.map((p) => (
          <div className="admin-row" key={p.slug}>
            <div className="admin-form">
              <span className="blog-post-title">{p.title || p.slug}</span>
              <span className={p.published ? 'blog-state-live' : 'blog-state-draft'}>
                {p.published ? '● Published' : '○ Draft'}
              </span>
            </div>
            <div className="admin-list-item-actions">
              <button type="button" className="admin-button" onClick={() => setDraft(p)}>
                Edit
              </button>
              <button
                type="button"
                className="admin-icon-button admin-icon-button-danger"
                onClick={() => void remove(p.slug)}
                aria-label={`Delete ${p.title || p.slug}`}
              >
                <HiOutlineTrash aria-hidden="true" />
              </button>
            </div>
          </div>
        ))}

        <button type="button" className="admin-button" onClick={() => setDraft(emptyPost())}>
          <HiOutlinePlus aria-hidden="true" /> New post
        </button>
      </div>

      {draft && (
        <>
          <h3 className="admin-subheading">{draft.slug ? `Editing: ${draft.slug}` : 'New post'}</h3>

          {/* Title and the article sit together at the top: everything else is
              settings, and putting a Summary box above the writing area made it
              look like the place to write. */}
          <div className="admin-form">
            <TextField
              label="Title"
              value={draft.title}
              onChange={(title) => setDraft({ ...draft, title })}
            />
          </div>

          <p className="admin-field-hint blog-blocks-hint">
            Just start typing. <kbd>Enter</kbd> starts a new paragraph, <kbd>/</kbd> on an empty
            line opens the block menu, and <kbd>Backspace</kbd> on an empty block removes it.
          </p>

          <ArticleEditor
            blocks={draft.blocks}
            onChange={(blocks) => setDraft({ ...draft, blocks })}
          />

          <details className="blog-settings">
            <summary>Post settings</summary>
            <div className="admin-form">
              <TextField
                label="Slug (leave blank to build it from the title)"
                placeholder="how-i-plan-before-i-build"
                value={draft.slug}
                onChange={(slug) => setDraft({ ...draft, slug })}
              />
              <TextAreaField
                label="Summary for the /blogs list"
                hint="Leave blank and the first paragraph is used."
                value={draft.desc}
                onChange={(desc) => setDraft({ ...draft, desc })}
              />
              <CheckboxField
                label="Published (unticked keeps it off /blogs)"
                checked={draft.published}
                onChange={(published) => setDraft({ ...draft, published })}
              />
            </div>
          </details>

          <SaveBar status={status} onSave={() => void save()} />
        </>
      )}
    </>
  );
}
