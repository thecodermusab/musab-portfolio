import { TextField } from '../../../components/admin/Field';
import { IconPicker } from '../../../components/admin/IconPicker';
import { ListEditor } from '../../../components/admin/ListEditor';
import { useSectionEditor } from './useSectionEditor';
import { SaveBar } from './SaveBar';
import type { SkillItem } from '../../../data/skills';

function skillFields(item: SkillItem, update: (next: SkillItem) => void) {
  return (
    <div className="admin-form">
      <TextField label="Name" value={item.name} onChange={(name) => update({ ...item, name })} />
      <IconPicker label="Icon" value={item.icon} onChange={(icon) => update({ ...item, icon })} />
      <TextField
        label="Colour"
        value={item.color}
        onChange={(color) => update({ ...item, color })}
      />
    </div>
  );
}

export function SkillsEditor() {
  const { draft, setDraft, status, save, disabled } = useSectionEditor('skills');

  return (
    <>
      <fieldset className="admin-fieldset" disabled={disabled}>
        <h3 className="admin-subheading">Technologies</h3>
        <ListEditor<SkillItem>
          items={draft.technologies}
          onChange={(technologies) => setDraft({ ...draft, technologies })}
          addLabel="Add technology"
          itemLabel={(item) => item.name || 'Untitled'}
          newItem={() => ({ name: '', icon: 'SiJavascript', color: '#ffffff' })}
          renderItem={skillFields}
        />

        <h3 className="admin-subheading">Tools</h3>
        <ListEditor<SkillItem>
          items={draft.tools}
          onChange={(tools) => setDraft({ ...draft, tools })}
          addLabel="Add tool"
          itemLabel={(item) => item.name || 'Untitled'}
          newItem={() => ({ name: '', icon: 'VscVscode', color: '#ffffff' })}
          renderItem={skillFields}
        />
      </fieldset>

      <SaveBar status={status} onSave={save} />
    </>
  );
}
