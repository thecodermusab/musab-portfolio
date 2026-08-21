import { TextField, TextAreaField, SelectField } from '../../../components/admin/Field';
import { IconPicker } from '../../../components/admin/IconPicker';
import type { BlogBlock } from '../../../data/blogBlocks';

const INLINE_HINT =
  '**bold** · ~~highlight~~ · {{#ff0000:colour}} · [text](url) · ![alt](img) · [[button|url]]';

/**
 * The form for one block, chosen by its type.
 *
 * String-array fields (list items, terminal commands) bind to `join('\n')` and
 * `split('\n')` with no filtering. Splitting alone round-trips exactly — "a\n"
 * becomes ["a", ""] and joins back to "a\n" — whereas dropping empty entries
 * would destroy the newline the moment it is typed, making a second item
 * impossible to add.
 */
export function BlockFields({
  block,
  update,
}: {
  block: BlogBlock;
  update: (next: BlogBlock) => void;
}) {
  switch (block.type) {
    case 'title':
    case 'header':
    case 'desc':
      return (
        <div className="admin-form">
          <TextField
            label="Text"
            value={block.text}
            onChange={(text) => update({ ...block, text })}
          />
        </div>
      );

    case 'paragraph':
      return (
        <div className="admin-form">
          <TextAreaField
            label="Text"
            hint={INLINE_HINT}
            value={block.text}
            onChange={(text) => update({ ...block, text })}
          />
        </div>
      );

    case 'tip':
    case 'warn':
    case 'dontDo':
      return (
        <div className="admin-form">
          <TextField
            label="Title (optional)"
            value={block.title}
            onChange={(title) => update({ ...block, title })}
          />
          <TextAreaField
            label="Text"
            hint={INLINE_HINT}
            value={block.text}
            onChange={(text) => update({ ...block, text })}
          />
        </div>
      );

    case 'orderedList':
    case 'unorderedList':
      return (
        <div className="admin-form">
          <TextAreaField
            label="Items (one per line)"
            hint={INLINE_HINT}
            value={block.items.join('\n')}
            onChange={(v) => update({ ...block, items: v.split('\n') })}
          />
        </div>
      );

    case 'image':
      return (
        <div className="admin-form">
          <TextField
            label="Image path"
            placeholder="/images/blog/example.png"
            value={block.src}
            onChange={(src) => update({ ...block, src })}
          />
          <TextField
            label="Alt text"
            value={block.alt}
            onChange={(alt) => update({ ...block, alt })}
          />
          <TextField
            label="Width"
            placeholder="100%"
            value={block.width}
            onChange={(width) => update({ ...block, width })}
          />
        </div>
      );

    case 'images':
      return (
        <div className="admin-form">
          <TextAreaField
            label="Images (one per line, as path|alt)"
            hint="/images/blog/a.png|First shot"
            value={block.images.map((i) => `${i.src}|${i.alt}`).join('\n')}
            onChange={(v) =>
              update({
                ...block,
                images: v.split('\n').map((line) => {
                  const [src = '', alt = ''] = line.split('|');
                  return { src, alt };
                }),
              })
            }
          />
        </div>
      );

    case 'terminal':
      return (
        <div className="admin-form">
          <TextField
            label="Title (optional)"
            value={block.title}
            onChange={(title) => update({ ...block, title })}
          />
          <TextAreaField
            label="Commands (one per line)"
            value={block.commands.join('\n')}
            onChange={(v) => update({ ...block, commands: v.split('\n') })}
          />
        </div>
      );

    case 'codeBlock':
      return (
        <div className="admin-form">
          <TextField
            label="Language"
            placeholder="bash"
            value={block.language}
            onChange={(language) => update({ ...block, language })}
          />
          <TextField
            label="Filename"
            placeholder="index.ts"
            value={block.filename}
            onChange={(filename) => update({ ...block, filename })}
          />
          <TextAreaField
            label="Code"
            value={block.code}
            onChange={(code) => update({ ...block, code })}
          />
        </div>
      );

    case 'textLine':
      return (
        <div className="admin-form">
          <IconPicker
            label="Icon"
            value={block.icon}
            onChange={(icon) => update({ ...block, icon })}
          />
          <TextField
            label="Text"
            value={block.text}
            onChange={(text) => update({ ...block, text })}
          />
        </div>
      );

    case 'buttons':
      return (
        <div className="admin-form">
          <SelectField
            label="Direction"
            value={block.direction}
            onChange={(v) => update({ ...block, direction: v as 'row' | 'column' })}
            options={['row', 'column']}
          />
          <TextAreaField
            label="Buttons (one per line, as label|url)"
            hint="Read the docs|https://example.com"
            value={block.buttons.map((b) => `${b.label}|${b.href}`).join('\n')}
            onChange={(v) =>
              update({
                ...block,
                buttons: v.split('\n').map((line) => {
                  const [label = '', href = ''] = line.split('|');
                  return { label, href };
                }),
              })
            }
          />
        </div>
      );

    case 'author':
      return (
        <div className="admin-form">
          <TextField
            label="Name"
            value={block.name}
            onChange={(name) => update({ ...block, name })}
          />
          <TextField
            label="Avatar path"
            placeholder="/images/profile/avatar.png"
            value={block.avatar}
            onChange={(avatar) => update({ ...block, avatar })}
          />
          <TextAreaField
            label="Text"
            hint={INLINE_HINT}
            value={block.text}
            onChange={(text) => update({ ...block, text })}
          />
        </div>
      );
  }
}
