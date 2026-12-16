import { Badge } from '@/shared/components';
import type { User } from '../model/types';

export function ProfileCard({ user }: { user: User }) {
  const initials = user.name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('');
  return (
    <div className="profile-card">
      <div className="avatar avatar--lg" aria-hidden="true">
        {initials}
      </div>
      <div>
        <h2 className="profile-card__name">{user.name}</h2>
        <p className="muted">{user.email}</p>
        <div className="profile-card__badges">
          <Badge tone="accent">{user.role === 'DISPATCHER' ? 'Flight Dispatcher' : 'Pilot'}</Badge>
          <Badge>Base {user.base}</Badge>
        </div>
      </div>
      <dl className="details">
        <div>
          <dt>Licence</dt>
          <dd>{user.licence}</dd>
        </div>
        <div>
          <dt>Type ratings</dt>
          <dd>{user.ratings.length ? user.ratings.join(', ') : '—'}</dd>
        </div>
        <div>
          <dt>Total hours</dt>
          <dd>{user.flightHours.toLocaleString('en-US')} h</dd>
        </div>
      </dl>
    </div>
  );
}
