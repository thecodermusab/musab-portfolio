import { TextField, TextAreaField, SelectField } from '../../../components/admin/Field';
import { IconPicker } from '../../../components/admin/IconPicker';
import { ListEditor } from '../../../components/admin/ListEditor';
import { useSectionEditor } from './useSectionEditor';
import { SaveBar } from './SaveBar';
import type { ExperienceEntry, ExperienceLink } from '../../../data/experience';

const STATUSES = ['present', 'past', 'future'] as const;

export function ExperienceEditor() {
  const { draft, setDraft, status, saveWith, disabled } = useSectionEditor('experience');

  // Blank/whitespace bullets are dropped here rather than in the textarea's
  // onChange, so typing a newline stays possible. ExperienceCard renders each
  // bullet as a list item, so an empty one would be a stray bullet.
  const handleSave = () => {
    saveWith({
      items: draft.items.map((e) => ({
        ...e,
        description: e.description.map((d) => d.trim()).filter((d) => d.length > 0),
      })),
    });
  };

  return (
    <>
      <fieldset className="admin-fieldset" disabled={disabled}>
        <ListEditor<ExperienceEntry>
          items={draft.items}
          onChange={(items) => setDraft({ ...draft, items })}
          addLabel="Add experience"
          itemLabel={(e) => e.company || 'Untitled entry'}
          newItem={() => ({
            company: '',
            role: '',
            dates: '',
            status: 'present',
            logoUrl: '',
            description: [],
            links: [],
          })}
          renderItem={(item, update) => (
            <div className="admin-form">
              <TextField
                label="Company"
                value={item.company}
                onChange={(company) => update({ ...item, company })}
              />
              <TextField
                label="Role"
                value={item.role}
                onChange={(role) => update({ ...item, role })}
              />
              <TextField
                label="Dates"
                value={item.dates}
                onChange={(dates) => update({ ...item, dates })}
                placeholder="Jan 2025 - Present"
              />
              <SelectField
                label="Status"
                value={item.status}
                options={STATUSES}
                onChange={(v) => update({ ...item, status: v as ExperienceEntry['status'] })}
              />
              <TextField
                label="Logo path"
                value={item.logoUrl}
                onChange={(logoUrl) => update({ ...item, logoUrl })}
                placeholder="/images/profile/avatar.png"
              />
              <TextAreaField
                label="Description (one bullet per line)"
                value={item.description.join('\n')}
                // Raw split, no filter: a controlled textarea that drops the
                // empty string a trailing Enter produces destroys the newline
                // as it is typed, making a second bullet impossible.
                // Sanitizing happens at save time.
                onChange={(v) => update({ ...item, description: v.split('\n') })}
              />
              <ListEditor<ExperienceLink>
                items={item.links ?? []}
                onChange={(links) => update({ ...item, links })}
                addLabel="Add link"
                itemLabel={(l) => l.label || 'Untitled link'}
                newItem={() => ({ url: '', icon: 'FaExternalLinkAlt', label: '' })}
                renderItem={(link, updateLink) => (
                  <div className="admin-form">
                    <TextField
                      label="URL"
                      type="url"
                      value={link.url}
                      onChange={(url) => updateLink({ ...link, url })}
                    />
                    <IconPicker
                      label="Icon"
                      value={link.icon}
                      onChange={(icon) => updateLink({ ...link, icon })}
                    />
                    <TextField
                      label="Accessible label"
                      value={link.label}
                      onChange={(label) => updateLink({ ...link, label })}
                      placeholder="MemoryOS on GitHub"
                    />
                  </div>
                )}
              />
            </div>
          )}
        />
      </fieldset>
      <SaveBar status={status} onSave={handleSave} />
    </>
  );
}
