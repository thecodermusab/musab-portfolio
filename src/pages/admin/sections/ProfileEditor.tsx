import { TextField, TextAreaField } from '../../../components/admin/Field';
import { useSectionEditor } from './useSectionEditor';
import { SaveBar } from './SaveBar';

export function ProfileEditor() {
  const { draft, setDraft, status, save, saving } = useSectionEditor('profile');

  return (
    <>
      <fieldset className="admin-fieldset" disabled={saving}>
        <div className="admin-form">
          <TextField
            label="Name"
            value={draft.name}
            onChange={(name) => setDraft({ ...draft, name })}
          />
          <TextField
            label="Handle"
            value={draft.handle}
            onChange={(handle) => setDraft({ ...draft, handle })}
          />
          <TextField
            label="Role"
            value={draft.role}
            onChange={(role) => setDraft({ ...draft, role })}
          />
          <TextField
            label="Location"
            value={draft.location}
            onChange={(location) => setDraft({ ...draft, location })}
          />
          <TextField
            label="Status line"
            value={draft.status.text}
            onChange={(text) => setDraft({ ...draft, status: { ...draft.status, text } })}
          />
          <TextField
            label="Email"
            type="email"
            value={draft.email}
            onChange={(email) => setDraft({ ...draft, email })}
          />
          <TextField
            label="GitHub username (contribution calendar)"
            value={draft.githubUsername}
            onChange={(githubUsername) => setDraft({ ...draft, githubUsername })}
          />
          <TextField
            label="GitHub URL (navbar button)"
            type="url"
            value={draft.githubUrl}
            onChange={(githubUrl) => setDraft({ ...draft, githubUrl })}
          />
          <TextAreaField
            label="Bio lines (one per line)"
            value={draft.bioLines.join('\n')}
            onChange={(v) => setDraft({ ...draft, bioLines: v.split('\n') })}
          />
        </div>
      </fieldset>
      <SaveBar status={status} onSave={save} />
    </>
  );
}
