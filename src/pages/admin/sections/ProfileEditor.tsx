import { TextField, TextAreaField } from '../../../components/admin/Field';
import { useSectionEditor } from './useSectionEditor';
import { SaveBar } from './SaveBar';

export function ProfileEditor() {
  const { draft, setDraft, status, saveWith, disabled } = useSectionEditor('profile');

  const handleSave = () => {
    // Trim and drop blank lines only at save time, not on every keystroke.
    // Filtering in the textarea's onChange was tried and reverted: it strips
    // the blank line a trailing Enter creates before the user has typed its
    // content, so the next character lands back on the previous line instead
    // of a new one (confirmed by reproduction: typing "Hello", Enter,
    // "World" produced the single line "HelloWorld"). Filtering here instead
    // keeps typing natural while still guaranteeing the published bio never
    // carries an empty entry — HeroSection renders each line as
    // <li key={line}>, so a blank one is both a stray bullet and a
    // duplicate-key collision.
    saveWith({
      ...draft,
      bioLines: draft.bioLines.map((l) => l.trim()).filter((l) => l.length > 0),
    });
  };

  return (
    <>
      <fieldset className="admin-fieldset" disabled={disabled}>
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
          <TextField
            label="Open-source button tooltip"
            placeholder="please give a start"
            value={draft.starTooltip}
            onChange={(starTooltip) => setDraft({ ...draft, starTooltip })}
          />
          <TextAreaField
            label="Bio lines (one per line)"
            hint="Wrap text in **double asterisks** to make it bold."
            value={draft.bioLines.join('\n')}
            onChange={(v) => setDraft({ ...draft, bioLines: v.split('\n') })}
          />
        </div>
      </fieldset>
      <SaveBar status={status} onSave={handleSave} />
    </>
  );
}
