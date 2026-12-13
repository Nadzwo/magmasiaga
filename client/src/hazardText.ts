// Display rules for official facts. Central place so the wording rules
// ("never say Aman", null ≠ failure, KRB ≠ activity level) are enforced once.
import type { MyLocationFacts, OfficialHazardSnapshot } from '../../shared/preparedness';

export const NOT_MAPPED_TEXT = 'Tidak termasuk zona terpetakan. Ini bukan jaminan bebas bahaya';
export const CHECK_FAILED_TEXT = 'Gagal memeriksa data MAGMA untuk titik ini. Coba lagi saat online';
export const NOT_SIMULATED_TEXT = 'Tidak disimulasikan';

export interface HazardRow {
  key: 'gunung_api' | 'longsor' | 'gempa' | 'tsunami';
  title: string;
  value: string;
  mapped: boolean;
}

export function hazardRows(my: MyLocationFacts, simulated = false): HazardRow[] {
  const fallback = simulated ? NOT_SIMULATED_TEXT : my.failed ? CHECK_FAILED_TEXT : NOT_MAPPED_TEXT;
  return [
    {
      key: 'gunung_api',
      title: 'Kawasan Rawan Bencana Gunung Api',
      value: my.volcano ? `KRB ${my.volcano.indga}${my.volcano.namobj ? `: ${my.volcano.namobj}` : ''}${my.volcano.remark ? ` (${my.volcano.remark})` : ''}` : fallback,
      mapped: my.volcano != null,
    },
    {
      key: 'longsor',
      title: 'Zona Kerentanan Gerakan Tanah',
      value: my.groundMovement ? [my.groundMovement.zona, my.groundMovement.unsur, my.groundMovement.wilayah].filter(Boolean).join(', ') : fallback,
      mapped: my.groundMovement != null,
    },
    {
      key: 'gempa',
      title: 'Kawasan Rawan Gempa Bumi',
      value: my.earthquake ? [my.earthquake.kelas, my.earthquake.namobj].filter(Boolean).join(', ') : fallback,
      mapped: my.earthquake != null,
    },
    {
      key: 'tsunami',
      title: 'Kawasan Rawan Tsunami',
      value: my.tsunami ? [my.tsunami.unsur, my.tsunami.wilayah].filter(Boolean).join(', ') + (my.tsunami.tahun ? ` (${my.tsunami.tahun})` : '') : fallback,
      mapped: my.tsunami != null,
    },
  ];
}

/** Best default hazard for Mode Darurat, based only on official facts. */
export function suggestedHazard(s: OfficialHazardSnapshot | null): HazardRow['key'] {
  if (!s) return 'gempa';
  if (s.nearestVolcano && s.nearestVolcano.statusLevel >= 2) return 'gunung_api';
  if (s.nearestEarthquake?.tsunamiPotential || s.myLocation.tsunami) return 'tsunami';
  if (s.myLocation.volcano) return 'gunung_api';
  if (s.myLocation.groundMovement || s.nearestGroundMovement) return 'longsor';
  return 'gempa';
}
