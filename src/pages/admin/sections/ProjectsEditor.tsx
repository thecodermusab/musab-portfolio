import { TextField, TextAreaField, CheckboxField } from '../../../components/admin/Field';
import { ListEditor } from '../../../components/admin/ListEditor';
import { useSectionEditor } from './useSectionEditor';
import { SaveBar } from './SaveBar';
import type { ProjectData } from '../../../data/projects';

function newProject(): ProjectData {
  // Every optional field is an empty value rather than undefined — Firestore
  // rejects undefined, and an empty banner renders the labelled placeholder.
  return {
    banner: '',
    name: '',
    desc: '',
    tech: [],
    github: '',
    live: '',
    isUnderDevelopment: false,
    isPrivate: false,
    stats: '',
  };
}

function projectFields(item: ProjectData, update: (next: ProjectData) => void) {
  return (
    <div className="admin-form">
      <TextField label="Name" value={item.name} onChange={(name) => update({ ...item, name })} />
      <TextAreaField
        label="Description"
        value={item.desc}
        onChange={(desc) => update({ ...item, desc })}
      />
      <TextField
        label="Banner path (leave empty to show a labelled placeholder)"
        value={item.banner}
        onChange={(banner) => update({ ...item, banner })}
        placeholder="/images/projects/my-project.png"
      />
      <TextAreaField
        label="Technologies (one per line)"
        value={item.tech.join('\n')}
        // Raw split, no filter: a controlled textarea that drops the empty
        // string a trailing Enter produces destroys the newline as it is typed,
        // making a second line impossible. Sanitizing happens at save time.
        onChange={(v) => update({ ...item, tech: v.split('\n') })}
      />
      <TextField
        label="GitHub URL"
        type="url"
        value={item.github}
        onChange={(github) => update({ ...item, github })}
      />
      <TextField
        label="Live URL (optional)"
        type="url"
        value={item.live ?? ''}
        onChange={(live) => update({ ...item, live })}
      />
      <TextField
        label="Stats badge (optional)"
        value={item.stats ?? ''}
        onChange={(stats) => update({ ...item, stats })}
        placeholder="4k+ downloads"
      />
      <CheckboxField
        label="Under development"
        checked={item.isUnderDevelopment ?? false}
        onChange={(isUnderDevelopment) => update({ ...item, isUnderDevelopment })}
      />
      <CheckboxField
        label="Private project"
        checked={item.isPrivate ?? false}
        onChange={(isPrivate) => update({ ...item, isPrivate })}
      />
    </div>
  );
}

export function ProjectsEditor() {
  const { draft, setDraft, status, saveWith, disabled } = useSectionEditor('projects');

  // Blank/whitespace tech entries are dropped here rather than in the textarea's
  // onChange, so typing a newline stays possible. ProjectCard renders each entry
  // as a chip, so an empty one would be a stray blank badge on the public site.
  const handleSave = () => {
    const clean = (list: ProjectData[]) =>
      list.map((p) => ({ ...p, tech: p.tech.map((t) => t.trim()).filter((t) => t.length > 0) }));
    saveWith({ featured: clean(draft.featured), additional: clean(draft.additional) });
  };

  return (
    <>
      <fieldset className="admin-fieldset" disabled={disabled}>
        <h3 className="admin-subheading">Featured (shown on the home page)</h3>
        <ListEditor<ProjectData>
          items={draft.featured}
          onChange={(featured) => setDraft({ ...draft, featured })}
          addLabel="Add featured project"
          itemLabel={(p) => p.name || 'Untitled project'}
          newItem={newProject}
          renderItem={projectFields}
        />

        <h3 className="admin-subheading">Additional (shown only on /projects)</h3>
        <ListEditor<ProjectData>
          items={draft.additional}
          onChange={(additional) => setDraft({ ...draft, additional })}
          addLabel="Add additional project"
          itemLabel={(p) => p.name || 'Untitled project'}
          newItem={newProject}
          renderItem={projectFields}
        />
      </fieldset>

      <SaveBar status={status} onSave={handleSave} />
    </>
  );
}
