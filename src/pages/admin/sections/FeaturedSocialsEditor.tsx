import { TextField, CheckboxField } from '../../../components/admin/Field';
import { IconPicker } from '../../../components/admin/IconPicker';
import { ListEditor } from '../../../components/admin/ListEditor';
import { useSectionEditor } from './useSectionEditor';
import { SaveBar } from './SaveBar';
import type { FeaturedSocial } from '../../../data/featuredSocials';

/** Mirrors MAX_CARDS in FeaturedSocials.tsx — two is what the layout holds. */
const MAX_CARDS = 2;

export function FeaturedSocialsEditor() {
  const { draft, setDraft, status, save, disabled } = useSectionEditor('featuredSocials');
  const atCap = draft.items.length >= MAX_CARDS;

  return (
    <>
      <fieldset className="admin-fieldset" disabled={disabled}>
        {atCap && (
          <p className="admin-field-hint">
            Two cards is the maximum. Remove one before adding another.
          </p>
        )}

        <ListEditor<FeaturedSocial>
          items={draft.items}
          onChange={(items) => setDraft({ ...draft, items })}
          addLabel={atCap ? 'Maximum of two' : 'Add card'}
          maxItems={MAX_CARDS}
          itemLabel={(item) => item.title || 'Untitled'}
          /* Colours (tile background, dot, button fill) are deliberately not
             exposed. The owner asked for colour fields to be removed from the
             admin; these stay on the data with sensible defaults so an existing
             card keeps its look — every update spreads `...item`. */
          newItem={() => ({
            icon: 'FaXTwitter',
            iconBackground: '#000000',
            iconColor: '#ffffff',
            title: '',
            subtitle: '',
            verified: false,
            statusDot: '',
            buttonLabel: 'Follow',
            buttonUrl: '',
            buttonColor: '',
            buttonTextColor: '',
          })}
          renderItem={(item, update) => (
            <div className="admin-form">
              <IconPicker
                label="Icon"
                value={item.icon}
                onChange={(icon) => update({ ...item, icon })}
              />
              <TextField
                label="Title"
                placeholder="Musab Moahmed"
                value={item.title}
                onChange={(title) => update({ ...item, title })}
              />
              <TextField
                label="Subtitle"
                placeholder="@maahir_03"
                value={item.subtitle}
                onChange={(subtitle) => update({ ...item, subtitle })}
              />
              <TextField
                label="Button label"
                placeholder="Follow"
                value={item.buttonLabel}
                onChange={(buttonLabel) => update({ ...item, buttonLabel })}
              />
              <TextField
                label="Button link"
                type="url"
                placeholder="https://x.com/maahir_03"
                value={item.buttonUrl}
                onChange={(buttonUrl) => update({ ...item, buttonUrl })}
              />
              <CheckboxField
                label="Show verified check"
                checked={item.verified}
                onChange={(verified) => update({ ...item, verified })}
              />
            </div>
          )}
        />
      </fieldset>
      <SaveBar status={status} onSave={save} />
    </>
  );
}
