import { iconNames, resolveIcon, type IconName } from '../../data/iconRegistry';

export function IconPicker({
  label,
  value,
  onChange,
}: {
  label: string;
  value: IconName;
  onChange: (v: IconName) => void;
}) {
  const Preview = resolveIcon(value);
  return (
    <label className="admin-field">
      <span>{label}</span>
      <div className="admin-icon-picker">
        <Preview aria-hidden="true" />
        <select value={value} onChange={(e) => onChange(e.target.value as IconName)}>
          {iconNames.map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </div>
    </label>
  );
}
