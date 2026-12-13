// Pure client-side rules, kept separate so they can be unit tested.
import type { OfficialHazardSnapshot } from '../../shared/preparedness';

/** Only about 110 m precision (3 decimals) leaves the device. */
export function hazardQuery(home: { lat: number; lng: number }): string {
  return new URLSearchParams({ lat: home.lat.toFixed(3), lng: home.lng.toFixed(3) }).toString();
}

/**
 * Changing the home point must never throw away the saved MAGMA snapshot.
 * With saved data, the point is replaced only once new data has arrived.
 */
export function planHomeSelection(saved: OfficialHazardSnapshot | null, offline: boolean) {
  return { applyNow: saved == null, fetch: !offline };
}

const STALE_MS = 30 * 60 * 1000;

/** Age is counted on the device: the server flag only describes the moment of the request. */
export function isSnapshotOld(snapshot: OfficialHazardSnapshot, now: number): boolean {
  return snapshot.feedMeta.isOlderThan30m || snapshot.receivedAt == null || now - snapshot.receivedAt > STALE_MS;
}

/** First complete phone number in free text as a tel: link, or null when there is none. */
export function telHref(contact: string): string | null {
  for (const match of contact.match(/\+?\d[\d\s().-]*/g) ?? []) {
    const digits = match.replace(/\D/g, '');
    if (digits.length >= 5) return `tel:${match.startsWith('+') ? '+' : ''}${digits}`;
  }
  return null;
}
