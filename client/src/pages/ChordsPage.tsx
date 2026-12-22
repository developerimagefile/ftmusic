import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Play, Volume2 } from 'lucide-react';
import { api } from '../api/client';
import { useAudioPlayer } from '../hooks/useAudioPlayer';
import { KeySidebar } from '../components/KeySidebar';
import { PianoKeyboard } from '../components/PianoKeyboard';
import { FretboardPanel } from '../components/FretboardPanel';
import { PromoFooter } from '../components/PromoFooter';
import type { ChordLookupResult, ChordType, MusicKey } from '../types/music';

export const ChordsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { activeId, play } = useAudioPlayer();

  const [keys, setKeys] = useState<MusicKey[]>([]);
  const [chords, setChords] = useState<ChordType[]>([]);
  const [data, setData] = useState<ChordLookupResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const keyId = Number(searchParams.get('keyId') || 4); // Default C
  const chordId = Number(searchParams.get('chordId') || 1); // Default Major
  const tabId = Number(searchParams.get('tabId') || 0);
  const gPos = Number(searchParams.get('gPos') || 1);
  const pPos = Number(searchParams.get('pPos') || 1);
  const isLeftHanded = searchParams.get('lrm')?.toUpperCase() === 'L';
  const instrument =
    searchParams.get('instrument') === 'ukulele' ? 'ukulele' : 'guitar';

  useEffect(() => {
    Promise.all([api.getKeys(), api.getChords()])
      .then(([k, c]) => {
        setKeys(k);
        setChords(c);
      })
      .catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    api
      .lookupChord(tabId > 0 ? { tabId } : { keyId, chordId })
      .then((res) => {
        if (!cancelled) {
          setData(res);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message);
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [keyId, chordId, tabId]);

  const updateSelection = (next: {
    keyId?: number;
    chordId?: number;
    gPos?: number;
    pPos?: number;
    lrm?: boolean;
    instrument?: 'guitar' | 'ukulele';
  }) => {
    const params = new URLSearchParams(searchParams);
    params.delete('tabId');
    if (next.keyId !== undefined) params.set('keyId', String(next.keyId));
    if (next.chordId !== undefined) params.set('chordId', String(next.chordId));
    if (next.gPos !== undefined) params.set('gPos', String(next.gPos));
    if (next.pPos !== undefined) params.set('pPos', String(next.pPos));
    if (next.lrm !== undefined) {
      if (next.lrm) params.set('lrm', 'L');
      else params.delete('lrm');
    }
    if (next.instrument !== undefined) {
      if (next.instrument === 'ukulele') params.set('instrument', 'ukulele');
      else params.delete('instrument');
    }
    setSearchParams(params);
  };

  const activePiano =
    data?.pianoPositions.find((p) => p.position === pPos) ||
    data?.pianoPositions[0] ||
    null;

  const activeGuitar =
    data?.guitarPositions.find((g) => g.position === gPos) ||
    data?.guitarPositions[0] ||
    null;

  const activeUkulele =
    data?.ukulelePositions.find((u) => u.position === gPos) ||
    data?.ukulelePositions[0] ||
    null;

  const activeFretAudio =
    instrument === 'ukulele' ? activeUkulele?.audio : activeGuitar?.audio;

  const handlePlayPianoKey = (keyIdx: number) => {
    const padded = String(keyIdx + 1).padStart(2, '0');
    play(`piano-key-${keyIdx}`, `/piano/p${padded}.mp3`, `/piano/p${padded}.ogg`);
  };

  const handlePlayGuitarString = (noteCode: string) => {
    const num = Number(noteCode);
    if (!Number.isNaN(num) && num > 0) {
      const padded = String(num).padStart(2, '0');
      play(`guitar-str-${num}`, `/guitar/g${padded}.mp3`, `/guitar/g${padded}.ogg`);
    }
  };

  return (
    <div className="workspace-grid">
      <KeySidebar
        keys={keys}
        selectedKeyId={data?.keyId ?? keyId}
        onSelectKey={(id) => updateSelection({ keyId: id, gPos: 1, pPos: 1 })}
      />

      <main className="main-content">
        <p className="intro-lead">
          <span className="text-brand">Welcome to Flame Tree Music</span> offering simple access to
          an extensive, considered range of chords and scales, for both{' '}
          <strong>guitar and keyboard</strong>.
        </p>

        <p className="ukulele-note">
          <strong>Ukulele chords</strong> appear only on the basic chords highlighted in our{' '}
          <button
            type="button"
            className="inline-link-btn"
            onClick={() => updateSelection({ instrument: 'ukulele', gPos: 1 })}
          >
            Pick Up and Play Ukulele
          </button>{' '}
          print book.
        </p>

        <div className="selector-bar">
          <label className="selector-group">
            <span className="selector-label">Select Key:</span>
            <select
              value={data?.keyId ?? keyId}
              onChange={(e) =>
                updateSelection({ keyId: Number(e.target.value), gPos: 1, pPos: 1 })
              }
              className="select-input"
            >
              {keys.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.name}
                </option>
              ))}
            </select>
          </label>

          <label className="selector-group">
            <span className="sr-only">Select Chord</span>
            <select
              value={data?.chordId ?? chordId}
              onChange={(e) =>
                updateSelection({ chordId: Number(e.target.value), gPos: 1, pPos: 1 })
              }
              className="select-input select-chord"
            >
              {chords.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.description || c.title.trim() || c.shortTitle}
                </option>
              ))}
            </select>
          </label>
        </div>

        {error && <div className="status-banner is-error">{error}</div>}
        {loading && !data && <div className="status-banner">Loading chord data…</div>}

        {data && (
          <>
            <div className="chord-header-row">
              <div className="chord-title-block">
                <h1 className="chord-heading">
                  <span className="chord-key-big">{data.keyName}</span>{' '}
                  <span className="chord-type-title">
                    {data.chordDescription || data.chordTitle.trim() || data.chordShort}
                  </span>
                </h1>
                {data.spelling && (
                  <p className="chord-spelling">
                    Chord Spelling: <span>{data.spelling}</span>
                  </p>
                )}
              </div>

              <Link to={`/scales?keyId=${data.keyId}`} className="view-scales-pill">
                <span>View Scales</span>
                <span className="pill-play-circle">
                  <Play size={12} fill="currentColor" />
                </span>
              </Link>
            </div>

            <div className="audio-controls-row">
              <div className="audio-group">
                <h2 className="audio-group-title">Listen to Piano</h2>
                <div className="audio-btn-pair">
                  <button
                    type="button"
                    className={`audio-btn ${activeId === 'piano-chord' ? 'playing' : ''}`}
                    disabled={!activePiano?.audio.chordMp3}
                    onClick={() =>
                      play(
                        'piano-chord',
                        activePiano?.audio.chordMp3,
                        activePiano?.audio.chordOgg
                      )
                    }
                  >
                    <Volume2 size={16} />
                    <span>Chord</span>
                  </button>
                  <button
                    type="button"
                    className={`audio-btn ${activeId === 'piano-arp' ? 'playing' : ''}`}
                    disabled={!activePiano?.audio.arpeggiatedMp3}
                    onClick={() =>
                      play(
                        'piano-arp',
                        activePiano?.audio.arpeggiatedMp3,
                        activePiano?.audio.arpeggiatedOgg
                      )
                    }
                  >
                    <Volume2 size={16} />
                    <span>Arpeggiated</span>
                  </button>
                </div>
              </div>

              <div className="audio-group audio-group-guitar-desktop">
                <h2 className="audio-group-title">
                  Listen to {instrument === 'ukulele' ? 'Ukulele' : 'Guitar'}
                </h2>
                <div className="audio-btn-pair">
                  <button
                    type="button"
                    className={`audio-btn ${activeId === 'fret-strum' ? 'playing' : ''}`}
                    disabled={!activeFretAudio?.strummedMp3}
                    onClick={() =>
                      play(
                        'fret-strum',
                        activeFretAudio?.strummedMp3,
                        activeFretAudio?.strummedOgg
                      )
                    }
                  >
                    <Volume2 size={16} />
                    <span>Strummed</span>
                  </button>
                  <button
                    type="button"
                    className={`audio-btn ${activeId === 'fret-arp' ? 'playing' : ''}`}
                    disabled={!activeFretAudio?.arpeggiatedMp3}
                    onClick={() =>
                      play(
                        'fret-arp',
                        activeFretAudio?.arpeggiatedMp3,
                        activeFretAudio?.arpeggiatedOgg
                      )
                    }
                  >
                    <Volume2 size={16} />
                    <span>Arpeggiated</span>
                  </button>
                </div>
              </div>
            </div>

            {data.pianoPositions.length > 1 && (
              <div className="piano-pos-bar">
                <span>Piano Voicing:</span>
                {data.pianoPositions.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className={`pos-btn ${(activePiano?.position ?? 1) === p.position ? 'active' : ''}`}
                    onClick={() => updateSelection({ pPos: p.position })}
                  >
                    Position {p.position}
                  </button>
                ))}
              </div>
            )}

            <PianoKeyboard
              keys={activePiano?.keys ?? Array(34).fill('0')}
              onPlayNote={handlePlayPianoKey}
            />
          </>
        )}
      </main>

      {data && (
        <div className="audio-group audio-group-guitar-mobile">
          <h2 className="audio-group-title">
            Listen to {instrument === 'ukulele' ? 'Ukulele' : 'Guitar'}
          </h2>
          <div className="audio-btn-pair">
            <button
              type="button"
              className={`audio-btn ${activeId === 'fret-strum' ? 'playing' : ''}`}
              disabled={!activeFretAudio?.strummedMp3}
              onClick={() =>
                play(
                  'fret-strum',
                  activeFretAudio?.strummedMp3,
                  activeFretAudio?.strummedOgg
                )
              }
            >
              <Volume2 size={16} />
              <span>Strummed</span>
            </button>
            <button
              type="button"
              className={`audio-btn ${activeId === 'fret-arp' ? 'playing' : ''}`}
              disabled={!activeFretAudio?.arpeggiatedMp3}
              onClick={() =>
                play(
                  'fret-arp',
                  activeFretAudio?.arpeggiatedMp3,
                  activeFretAudio?.arpeggiatedOgg
                )
              }
            >
              <Volume2 size={16} />
              <span>Arpeggiated</span>
            </button>
          </div>
        </div>
      )}

      <FretboardPanel
        instrument={instrument}
        onInstrumentChange={(inst) => updateSelection({ instrument: inst, gPos: 1 })}
        guitarPositions={data?.guitarPositions ?? []}
        ukulelePositions={data?.ukulelePositions ?? []}
        selectedPosition={gPos}
        isLeftHanded={isLeftHanded}
        onSelectPosition={(pos, lh) => updateSelection({ gPos: pos, lrm: lh })}
        onPlayStringNote={instrument === 'guitar' ? handlePlayGuitarString : undefined}
      />

      <PromoFooter />
    </div>
  );
};
