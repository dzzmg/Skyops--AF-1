export type SpeedUnit = 'KT' | 'KMH';
export type AltitudeUnit = 'FT' | 'M';

export function formatSpeed(knots: number, unit: SpeedUnit): string {
  return unit === 'KT' ? `${Math.round(knots)} kt` : `${Math.round(knots * 1.852)} km/h`;
}

export function formatAltitude(feet: number, unit: AltitudeUnit): string {
  if (feet <= 0) return 'On ground';
  if (unit === 'FT') {
    return feet >= 18000 ? `FL${Math.round(feet / 100)}` : `${Math.round(feet).toLocaleString('en-US')} ft`;
  }
  return `${Math.round(feet * 0.3048).toLocaleString('en-US')} m`;
}
