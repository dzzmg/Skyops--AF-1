import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { ThunkDispatch, UnknownAction } from '@reduxjs/toolkit';
import { Card, PageHeader } from '@/shared/components';
import { profileErrorCleared, updateProfile } from '../model/authSlice';
import type { AuthState } from '../model/authSlice';
import { ProfileCard } from '../components/ProfileCard';
import { ProfileForm } from '../components/ProfileForm';
import type { ProfileUpdate } from '../model/types';

type State = { auth: AuthState };

export function ProfilePage() {
  const dispatch = useDispatch<ThunkDispatch<State, unknown, UnknownAction>>();
  const { user, profileStatus, profileError } = useSelector((s: State) => s.auth);

  useEffect(() => {
    dispatch(profileErrorCleared());
  }, [dispatch]);

  if (!user) return null;

  return (
    <>
      <PageHeader title="My profile" subtitle="Personal and licence details" />
      <div className="grid grid--2">
        <Card title="Crew record">
          <ProfileCard user={user} />
        </Card>
        <Card title="Edit details">
          <ProfileForm
            key={user.name + user.phone + user.base}
            user={user}
            saving={profileStatus === 'loading'}
            saved={profileStatus === 'succeeded'}
            error={profileError}
            onSave={(u: ProfileUpdate) => dispatch(updateProfile(u))}
          />
        </Card>
      </div>
    </>
  );
}
