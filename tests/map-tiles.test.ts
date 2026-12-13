// Map images (OSM basemap, MAGMA WMS) must keep loading once the service worker is active.
import { describe, it, expect } from 'vitest';
import type { AddressInfo } from 'node:net';
import { MagmaClient } from '../server/magma';
import { createApp } from '../server/index';
import { workbox } from '../vite.config';

const MAP_URLS = [
  'https://tile.openstreetmap.org/5/25/16.png',
  'https://vsi.esdm.go.id/data/api/public/geohazard/map-layer/wms?service=WMS&request=GetMap',
];

describe('peta dengan service worker', () => {
  it('service worker tidak mencegat permintaan gambar peta', () => {
    const rules = workbox?.runtimeCaching ?? [];
    expect(rules.length).toBeGreaterThan(0);
    for (const url of MAP_URLS) {
      const matching = rules.filter((r) => !(r.urlPattern instanceof RegExp) || r.urlPattern.test(url));
      expect(matching, url).toEqual([]);
    }
  });

  it('CSP connect-src mengizinkan host peta, sebagai pengaman bila ada fetch ke sana', async () => {
    const magma = new MagmaClient({ accessToken: 'uji', fetchImpl: async () => new Response('[]') });
    const server = createApp({ magma }).listen(0);
    try {
      const { port } = server.address() as AddressInfo;
      const res = await fetch(`http://127.0.0.1:${port}/api/health`);
      const connectSrc = (res.headers.get('content-security-policy') ?? '').split(';').find((d) => d.startsWith('connect-src')) ?? '';
      expect(connectSrc.split(' ')).toEqual(expect.arrayContaining(["'self'", 'https://tile.openstreetmap.org', 'https://vsi.esdm.go.id']));
    } finally {
      server.close();
    }
  });
});
