import { Button, Card, PageHeader } from '@/shared/components';
import { useSettings } from '../context/useSettings';
import { SettingsForm } from '../components/SettingsForm';

export function SettingsPage() {
  const { settings, update, reset } = useSettings();

  return (
    <>
      <PageHeader title="Settings" subtitle="Saved in this browser" actions={<Button onClick={reset}>Reset to defaults</Button>} />
      <div className="grid grid--2">
        <Card title="Display preferences">
          <SettingsForm settings={settings} onChange={update} />
        </Card>
        <Card title="Demo controls">
          <label className="toggle">
            <input
              type="checkbox"
              checked={settings.simulateFailures}
              onChange={(e) => update('simulateFailures', e.target.checked)}
            />
            <span>
              <strong>Simulate unreliable network</strong>
              <br />
              <span className="muted">About 30% of API requests fail with HTTP 503, to demonstrate error handling and retry.</span>
            </span>
          </label>
        </Card>
      </div>
    </>
  );
}
