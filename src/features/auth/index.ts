/**
 * Public API of the auth feature.
 * Other modules may import ONLY from this file (enforced by ESLint).
 */
export { authReducer, login, loggedOut, restoreSession, updateProfile } from './model/authSlice';
export type { AuthState } from './model/authSlice';
export { selectCurrentUser, selectIsAuthenticated, selectCanOperate } from './model/selectors';
export type { User, UserRole } from './model/types';
export { useAuth } from './hooks/useAuth';
export { RequireAuth } from './components/RequireAuth';
export { LoginPage } from './containers/LoginPage';
export { ProfilePage } from './containers/ProfilePage';
