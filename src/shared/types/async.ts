/**
 * Lifecycle of any asynchronous request held in the store.
 * Every slice that loads remote data uses the same four states,
 * so the UI can render loading / success / error in a uniform way.
 */
export type AsyncStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

export interface AsyncState {
  status: AsyncStatus;
  error: string | null;
}
