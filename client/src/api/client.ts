import type {
  BookExample,
  ChordLookupResult,
  ChordType,
  MusicKey,
  ScaleLookupResult,
  ScaleType,
} from '../types/music';

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  getKeys: () => fetchJson<MusicKey[]>('/api/keys'),
  getChords: () => fetchJson<ChordType[]>('/api/chords'),
  lookupChord: (params: { keyId?: number; chordId?: number; tabId?: number }) => {
    const qs = new URLSearchParams();
    if (params.tabId && params.tabId > 0) {
      qs.set('tabId', String(params.tabId));
    } else {
      if (params.keyId) qs.set('keyId', String(params.keyId));
      if (params.chordId) qs.set('chordId', String(params.chordId));
    }
    return fetchJson<ChordLookupResult>(`/api/chords/lookup?${qs.toString()}`);
  },
  getScales: () => fetchJson<ScaleType[]>('/api/scales'),
  lookupScale: (params: { keyId?: number; scaleId?: number; sfId?: number }) => {
    const qs = new URLSearchParams();
    if (params.sfId && params.sfId > 0) {
      qs.set('sfId', String(params.sfId));
    } else {
      if (params.keyId) qs.set('keyId', String(params.keyId));
      if (params.scaleId) qs.set('scaleId', String(params.scaleId));
    }
    return fetchJson<ScaleLookupResult>(`/api/scales/lookup?${qs.toString()}`);
  },
  getExamples: () => fetchJson<BookExample[]>('/api/examples'),
  getExampleByPage: (page: number) =>
    fetchJson<BookExample>(`/api/examples?page=${encodeURIComponent(page)}`),
};
