/**
 * Runtime knobs of the mock backend.
 * TIME_SCALE accelerates the operations clock so flights visibly depart,
 * fly and land during a short demo (×20: one real minute = 20 ops minutes).
 */
export const TIME_SCALE = 20;
export const LATENCY_MS: [number, number] = [250, 700];

let failureRate = 0;

export function setMockFailureRate(rate: number): void {
  failureRate = Math.min(1, Math.max(0, rate));
}

export function getMockFailureRate(): number {
  return failureRate;
}
