import { useCallback, useEffect, useState } from 'react';
import { HiOutlinePlus, HiOutlineTrash } from 'react-icons/hi2';
import { TextField, TextAreaField, CheckboxField } from '../../../components/admin/Field';
import { SaveBar } from './SaveBar';
import type { BlogPost } from '../../../data/blogBlocks';
import { AddBlockBar } from '../../../blog/AddBlockBar';
import { createBlock, newId } from '../../../blog/registry';
import { BlockEditorRow } from '../../../blog/BlockEditorRow';
import type { AnyBlock } from '../../../blog/types';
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
      const next = { ...draft, slug };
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

  const updateBlock = (i: number, next: AnyBlock) => {
    if (!draft) return;
    const blocks = [...draft.blocks];
    blocks[i] = next;
    setDraft({ ...draft, blocks });
  };

  const moveBlock = (i: number, delta: number) => {
    if (!draft) return;
    const target = i + delta;
    if (target < 0 || target >= draft.blocks.length) return;
    const blocks = [...draft.blocks];
    [blocks[i], blocks[target]] = [blocks[target], blocks[i]];
    setDraft({ ...draft, blocks });
  };

  const duplicateBlock = (i: number) => {
    if (!draft) return;
    const source = draft.blocks[i];
    const blocks = [...draft.blocks];
    // A fresh id: two blocks sharing one would break React's keys and the
    // drag-and-drop identity that replaces the arrows later.
    blocks.splice(i + 1, 0, { ...source, id: newId() });
    setDraft({ ...draft, blocks });
  };

  const removeBlock = (i: number) =>
    draft && setDraft({ ...draft, blocks: draft.blocks.filter((_, n) => n !== i) });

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

          <div className="admin-form">
            <TextField
              label="Title"
              value={draft.title}
              onChange={(title) => setDraft({ ...draft, title })}
            />
            <TextField
              label="Slug (leave blank to build it from the title)"
              placeholder="how-i-plan-before-i-build"
              value={draft.slug}
              onChange={(slug) => setDraft({ ...draft, slug })}
            />
            <TextAreaField
              label="Summary"
              hint="One or two lines, shown on the /blogs list. This is not part of the article."
              value={draft.desc}
              onChange={(desc) => setDraft({ ...draft, desc })}
            />
            <CheckboxField
              label="Published (unticked keeps it off /blogs)"
              checked={draft.published}
              onChange={(published) => setDraft({ ...draft, published })}
            />
          </div>

          <h3 className="admin-subheading">The article</h3>
          <p className="admin-field-hint blog-blocks-hint">
            This is where you write. Add a Paragraph block and type into it, or press <kbd>/</kbd>{' '}
            below to pick any other block.
          </p>

          <AddBlockBar
            onInsert={(type) =>
              setDraft({ ...draft, blocks: [...draft.blocks, createBlock(type)] })
            }
          />

          <div className="admin-list">
            {draft.blocks.map((block, i) => (
              <BlockEditorRow
                key={block.id}
                block={block}
                index={i}
                total={draft.blocks.length}
                onChange={(next) => updateBlock(i, next)}
                onMove={(delta) => moveBlock(i, delta)}
                onDuplicate={() => duplicateBlock(i)}
                onRemove={() => removeBlock(i)}
              />
            ))}
          </div>

          <SaveBar status={status} onSave={() => void save()} />
        </>
      )}
    </>
  );
}
