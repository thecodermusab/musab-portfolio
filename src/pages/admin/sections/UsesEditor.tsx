import { TextField } from '../../../components/admin/Field';
import { ListEditor } from '../../../components/admin/ListEditor';
import { useSectionEditor } from './useSectionEditor';
import { SaveBar } from './SaveBar';
import type { UsesCategory, UsesItem } from '../../../data/uses';

export function UsesEditor() {
  const { draft, setDraft, status, save, disabled } = useSectionEditor('uses');

  return (
    <>
      <fieldset className="admin-fieldset" disabled={disabled}>
        <ListEditor<UsesCategory>
          items={draft.categories}
          onChange={(categories) => setDraft({ ...draft, categories })}
          addLabel="Add category"
          itemLabel={(c) => c.category || 'Untitled category'}
          newItem={() => ({ category: '', items: [] })}
          renderItem={(category, updateCategory) => (
            <div className="admin-form">
              <TextField
                label="Category name"
                value={category.category}
                onChange={(v) => updateCategory({ ...category, category: v })}
              />
              <ListEditor<UsesItem>
                items={category.items}
                onChange={(items) => updateCategory({ ...category, items })}
                addLabel="Add item"
                itemLabel={(i) => i.name || 'Untitled item'}
                compact
                columns={['Label', 'Name', 'Link (optional)']}
                // Empty string, never undefined — Firestore rejects undefined.
                newItem={() => ({ label: '', name: '', link: '' })}
                renderItem={(item, updateItem) => (
                  <div className="admin-form">
                    <TextField
                      label="Label"
                      value={item.label}
                      onChange={(label) => updateItem({ ...item, label })}
                    />
                    <TextField
                      label="Name"
                      value={item.name}
                      onChange={(name) => updateItem({ ...item, name })}
                    />
                    <TextField
                      label="Link (optional)"
                      type="url"
                      value={item.link ?? ''}
                      onChange={(link) => updateItem({ ...item, link })}
                    />
                  </div>
                )}
              />
            </div>
          )}
        />
      </fieldset>
      <SaveBar status={status} onSave={save} />
    </>
  );
}
