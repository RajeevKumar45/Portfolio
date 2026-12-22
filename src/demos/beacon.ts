/**
 * Vigil's 5-byte beacon payload and urgency score, as in
 * ble/BleProtocol.kt (Telemetry.encode) and rescuer/Urgency.kt (UrgencyScorer).
 */
export type Status = 'moving' | 'still' | 'sos';

export interface Beacon {
  sessionId: number;
  battery: number;
  minutesStill: number;
  status: Status;
  injured: boolean;
  trapped: boolean;
  breathing: boolean;
  fall: boolean;
  /** 0 to 3, where 3 means three or more. */
  companions: number;
}

const STATUS_CODE: Record<Status, number> = { moving: 0, still: 1, sos: 2 };
const clamp = (value: number, max: number) => Math.min(Math.max(Math.trunc(value), 0), max);

export function encodeBeacon(beacon: Beacon): number[] {
  return [
    (beacon.sessionId >> 8) & 0xff,
    beacon.sessionId & 0xff,
    clamp(beacon.battery, 100) | (beacon.fall ? 0x80 : 0),
    clamp(beacon.minutesStill, 127),
    STATUS_CODE[beacon.status] |
      (beacon.injured ? 0x04 : 0) |
      (beacon.trapped ? 0x08 : 0) |
      (beacon.breathing ? 0x10 : 0) |
      (clamp(beacon.companions, 3) << 5),
  ];
}

export const toHex = (byte: number) => byte.toString(16).toUpperCase().padStart(2, '0');

export interface Urgency {
  score: number;
  tier: 'Critical' | 'High' | 'Stable';
  reasons: string[];
}

export function scoreUrgency(beacon: Beacon): Urgency {
  const parts: Array<[points: number, reason: string]> = [];
  if (beacon.status === 'sos') parts.push([50, 'SOS']);
  if (beacon.status === 'still') parts.push([25, 'not moving']);
  if (beacon.fall) parts.push([20, 'fall detected']);
  if (beacon.breathing) parts.push([30, 'hard to breathe']);
  if (beacon.injured) parts.push([20, 'injured']);
  if (beacon.trapped) parts.push([20, 'trapped']);
  if (beacon.companions > 0) {
    parts.push([5 * beacon.companions, beacon.companions >= 3 ? '3 or more people with them' : `${beacon.companions} with them`]);
  }
  if (beacon.minutesStill > 0) {
    parts.push([Math.trunc(Math.min(beacon.minutesStill, 60) / 2), `still for ${beacon.minutesStill} min`]);
  }
  const batteryPoints = beacon.battery < 15 ? 25 : beacon.battery < 30 ? 15 : beacon.battery < 50 ? 5 : 0;
  if (batteryPoints > 0) parts.push([batteryPoints, 'low battery']);

  const score = parts.reduce((sum, [points]) => sum + points, 0);
  return {
    score,
    tier: score >= 60 ? 'Critical' : score >= 40 ? 'High' : 'Stable',
    reasons: parts.length > 0 ? parts.map(([, reason]) => reason) : ['moving, good battery'],
  };
}
