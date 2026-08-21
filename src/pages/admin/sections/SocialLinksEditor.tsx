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
              <TextField
                label="Colour"
                value={item.color}
                onChange={(color) => update({ ...item, color })}
              />
            </div>
          )}
        />
      </fieldset>
      <SaveBar status={status} onSave={save} />
    </>
  );
}
