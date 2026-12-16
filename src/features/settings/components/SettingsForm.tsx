import type { Settings } from '../context/settingsContextModel';

interface SettingsFormProps {
  settings: Settings;
  onChange: <K extends keyof Settings>(key: K, value: Settings[K]) => void;
}

interface SegmentedProps<T extends string> {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}

function Segmented<T extends string>({ label, value, options, onChange }: SegmentedProps<T>) {
  return (
    <div className="field">
      <span className="field__label">{label}</span>
      <div className="segmented" role="radiogroup" aria-label={label}>
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={value === o.value}
            className={`segmented__option ${value === o.value ? 'is-active' : ''}`}
            onClick={() => onChange(o.value)}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Presenter for the settings page. */
export function SettingsForm({ settings, onChange }: SettingsFormProps) {
  return (
    <div className="form">
      <Segmented
        label="Theme"
        value={settings.theme}
        options={[
          { value: 'dark', label: 'Night shift (dark)' },
          { value: 'light', label: 'Day shift (light)' },
        ]}
        onChange={(v) => onChange('theme', v)}
      />
      <Segmented
        label="Time display"
        value={settings.timeMode}
        options={[
          { value: 'UTC', label: 'UTC (Zulu)' },
          { value: 'LOCAL', label: 'Local time' },
        ]}
        onChange={(v) => onChange('timeMode', v)}
      />
      <Segmented
        label="Speed unit"
        value={settings.speedUnit}
        options={[
          { value: 'KT', label: 'Knots' },
          { value: 'KMH', label: 'km/h' },
        ]}
        onChange={(v) => onChange('speedUnit', v)}
      />
      <Segmented
        label="Altitude unit"
        value={settings.altitudeUnit}
        options={[
          { value: 'FT', label: 'Feet / flight level' },
          { value: 'M', label: 'Metres' },
        ]}
        onChange={(v) => onChange('altitudeUnit', v)}
      />
    </div>
  );
}
