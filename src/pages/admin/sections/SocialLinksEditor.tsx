import { TextField } from '../../../components/admin/Field';
import { IconPicker } from '../../../components/admin/IconPicker';
import { ListEditor } from '../../../components/admin/ListEditor';
import { useSectionEditor } from './useSectionEditor';
import { SaveBar } from './SaveBar';
import type { SocialLink } from '../../../data/socialLinks';

export function SocialLinksEditor() {
  const { draft, setDraft, status, save, disabled } = useSectionEditor('socialLinks');

  return (
    <>
      <fieldset className="admin-fieldset" disabled={disabled}>
        <ListEditor<SocialLink>
          items={draft.items}
          onChange={(items) => setDraft({ ...draft, items })}
          addLabel="Add social link"
          itemLabel={(item) => item.name || 'Untitled'}
          compact
          columns={['Name', 'URL', 'Icon']}
          /* No colour field is rendered — the owner does not want icon colours
             editable. `color` stays on the data and keeps rendering; each update
             spreads `...item`, so an existing link keeps its colour. */
          newItem={() => ({ name: '', url: '', icon: 'FaGithub', color: '#ffffff' })}
          renderItem={(item, update) => (
            <div className="admin-form">
              <TextField
                label="Name"
                value={item.name}
                onChange={(name) => update({ ...item, name })}
              />
              <TextField
                label="URL"
                type="url"
                value={item.url}
                onChange={(url) => update({ ...item, url })}
              />
              <IconPicker
                label="Icon"
                value={item.icon}
                onChange={(icon) => update({ ...item, icon })}
              />
            </div>
          )}
        />
      </fieldset>
      <SaveBar status={status} onSave={save} />
    </>
  );
}
