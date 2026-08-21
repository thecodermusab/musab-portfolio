import { TextField, CheckboxField, SelectField } from '../../../components/admin/Field';
import { ListEditor } from '../../../components/admin/ListEditor';
import { useSectionEditor } from './useSectionEditor';
import { SaveBar } from './SaveBar';
import { socialPlatforms, type PlatformKey } from '../../../data/socialPlatforms';
import type { FeaturedSocial } from '../../../data/featuredSocials';

/** Mirrors MAX_CARDS in FeaturedSocials.tsx — two is what the layout holds. */
const MAX_CARDS = 2;

const PLATFORM_KEYS = Object.keys(socialPlatforms) as PlatformKey[];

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
          /* No colour or icon fields: choosing a platform brings its icon and
             brand colours from the registry, so there is nothing to pick or
             mistype here. */
          newItem={() => ({
            platform: 'x',
            title: '',
            subtitle: '',
            verified: false,
            statusDot: '',
            buttonLabel: 'Follow',
            buttonUrl: '',
          })}
          renderItem={(item, update) => (
            <div className="admin-form">
              <SelectField
                label="Platform"
                value={item.platform}
                onChange={(v) => update({ ...item, platform: v as PlatformKey })}
                options={PLATFORM_KEYS}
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
