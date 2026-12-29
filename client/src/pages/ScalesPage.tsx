import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Play, Volume2 } from 'lucide-react';
import { api } from '../api/client';
import { useAudioPlayer } from '../hooks/useAudioPlayer';
import { KeySidebar } from '../components/KeySidebar';
import { PromoFooter } from '../components/PromoFooter';
import type { MusicKey, ScaleLookupResult, ScaleType } from '../types/music';

const SCALE_WHITE_KEYS = [
  { index: 0, label: 'C' },
  { index: 2, label: 'D' },
  { index: 4, label: 'E' },
  { index: 5, label: 'F' },
  { index: 7, label: 'G' },
  { index: 9, label: 'A' },
  { index: 11, label: 'B' },
  { index: 12, label: 'C' },
  { index: 14, label: 'D' },
  { index: 16, label: 'E' },
  { index: 17, label: 'F' },
  { index: 19, label: 'G' },
  { index: 21, label: 'A' },
  { index: 23, label: 'B' },
  { index: 24, label: 'C' },
];

const SCALE_BLACK_KEYS = [
  { index: 1, leftPct: 6.67, label: 'C#' },
  { index: 3, leftPct: 13.33, label: 'D#' },
  { index: 6, leftPct: 26.67, label: 'F#' },
  { index: 8, leftPct: 33.33, label: 'G#' },
  { index: 10, leftPct: 40.0, label: 'A#' },
  { index: 13, leftPct: 53.33, label: 'C#' },
  { index: 15, leftPct: 60.0, label: 'D#' },
  { index: 18, leftPct: 73.33, label: 'F#' },
  { index: 20, leftPct: 80.0, label: 'G#' },
  { index: 22, leftPct: 86.67, label: 'A#' },
];

const FINGER_LABELS = [
  { num: '1', label: 'Thumb' },
  { num: '2', label: 'first' },
  { num: '3', label: 'middle' },
  { num: '4', label: 'ring' },
  { num: '5', label: 'little' },
];

function formatNoteSymbols(text: string): string {
  return text
    .replace(/#/g, '♯')
    .replace(/b/g, '♭')
    .replace(/n/g, '♮')
    .replace(/~/g, '♭♭');
}

export const ScalesPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { activeId, play } = useAudioPlayer();

  const [keys, setKeys] = useState<MusicKey[]>([]);
  const [scales, setScales] = useState<ScaleType[]>([]);
  const [data, setData] = useState<ScaleLookupResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showTabHelp, setShowTabHelp] = useState(false);

  const keyId = Number(searchParams.get('keyId') || 4);
  const scaleId = Number(searchParams.get('scaleId') || 1);
  const sfId = Number(searchParams.get('sfId') || 0);

  useEffect(() => {
    Promise.all([api.getKeys(), api.getScales()])
      .then(([k, s]) => {
        setKeys(k);
        setScales(s);
      })
      .catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    api
      .lookupScale(sfId > 0 ? { sfId } : { keyId, scaleId })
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
  }, [keyId, scaleId, sfId]);

  const updateSelection = (nextKeyId: number, nextScaleId: number) => {
    setSearchParams({
      keyId: String(nextKeyId),
      scaleId: String(nextScaleId),
    });
  };

  const scaleDisplayTitle =
    data?.description || data?.scaleTitle.trim() || data?.scaleShort || '';

  return (
    <div className="workspace-grid scales-layout">
      <KeySidebar
        keys={keys}
        selectedKeyId={data?.keyId ?? keyId}
        onSelectKey={(id) => updateSelection(id, data?.scaleId ?? scaleId)}
      />

      <main className="main-content scales-main">
        <p className="intro-lead">
          <span className="text-brand">Welcome to Flame Tree Music</span> offering simple access to
          an extensive, considered range of chords, scales and examples, for both{' '}
          <strong>guitar and keyboard</strong>.
        </p>

        <div className="selector-bar">
          <label className="selector-group">
            <span className="selector-label">Select Key:</span>
            <select
              value={data?.keyId ?? keyId}
              onChange={(e) =>
                updateSelection(Number(e.target.value), data?.scaleId ?? scaleId)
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
            <span className="sr-only">Select Scale or Mode</span>
            <select
              value={data?.scaleId ?? scaleId}
              onChange={(e) =>
                updateSelection(data?.keyId ?? keyId, Number(e.target.value))
              }
              className="select-input select-chord"
            >
              {scales.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.description || s.title.trim() || s.shortTitle}
                </option>
              ))}
            </select>
          </label>
        </div>

        <p className="ukulele-note">
          Just select the <span className="text-brand">key</span> then choose the{' '}
          <span className="text-brand">Scale or Mode!</span> The ones in red are{' '}
          <span className="text-brand">FREE</span>
        </p>

        {error && <div className="status-banner is-error">{error}</div>}
        {loading && !data && <div className="status-banner">Loading scale data…</div>}

        {data && (
          <>
            <div className="chord-header-row">
              <div className="chord-title-block">
                <h1 className="chord-heading">
                  <span className="chord-key-big">{data.keyName}</span>{' '}
                  <span className="chord-type-title">{scaleDisplayTitle}</span>
                </h1>
              </div>

              <Link to={`/chords?keyId=${data.keyId}`} className="view-scales-pill">
                <span>Go to Chords</span>
                <span className="pill-play-circle">
                  <Play size={12} fill="currentColor" />
                </span>
              </Link>
            </div>

            <div className="scale-pattern-box">
              <div className="scale-pattern-row">
                <span className="scale-pattern-label">Scale Pattern up:</span>
                <span>{formatNoteSymbols(data.notesUp.join(' '))}</span>
              </div>
              <div className="scale-pattern-row">
                <span className="scale-pattern-label">down:</span>
                <span>{formatNoteSymbols(data.notesDown.join(' '))}</span>
              </div>
            </div>

            <div className="scale-audio-row">
              <button
                type="button"
                className={`audio-btn ${activeId === 'scale-piano' ? 'playing' : ''}`}
                onClick={() =>
                  play('scale-piano', data.audio.pianoMp3, data.audio.pianoOgg)
                }
              >
                <Volume2 size={16} />
                <span>
                  Listen as <strong className="text-brand">Piano</strong>
                </span>
              </button>
              <button
                type="button"
                className={`audio-btn ${activeId === 'scale-guitar' ? 'playing' : ''}`}
                onClick={() =>
                  play('scale-guitar', data.audio.guitarMp3, data.audio.guitarOgg)
                }
              >
                <Volume2 size={16} />
                <span>
                  Listen as <strong className="text-brand">Guitar Tab</strong>
                </span>
              </button>
            </div>

            <div className="scale-piano-stage" role="group" aria-label="Scale piano fingering">
              <img
                src="/images/keyboard-scales.jpg"
                alt="Piano keyboard C to C"
                className="scale-piano-bg"
              />
              {SCALE_WHITE_KEYS.map((wk, posIdx) => {
                const finger = data.pianoKeys[wk.index];
                if (!finger) return null;
                const leftPct = ((posIdx + 0.5) / SCALE_WHITE_KEYS.length) * 100;
                return (
                  <span
                    key={`sw-${wk.index}`}
                    className="scale-key-dot is-white"
                    style={{ left: `${leftPct}%` }}
                    title={`${wk.label} - Right hand finger ${finger}`}
                  >
                    <span className="piano-finger-dot right-hand">{finger}</span>
                  </span>
                );
              })}
              {SCALE_BLACK_KEYS.map((bk) => {
                const finger = data.pianoKeys[bk.index];
                if (!finger) return null;
                return (
                  <span
                    key={`sb-${bk.index}`}
                    className="scale-key-dot is-black"
                    style={{ left: `${bk.leftPct}%` }}
                    title={`${bk.label} - Right hand finger ${finger}`}
                  >
                    <span className="piano-finger-dot right-hand">{finger}</span>
                  </span>
                );
              })}
            </div>

            <div className="scale-finger-legend">
              <span className="scale-finger-legend-title">Right Hand Fingering Key:</span>
              <div className="scale-finger-legend-items">
                {FINGER_LABELS.map((item) => (
                  <span key={item.num} className="scale-finger-legend-item">
                    <span className="piano-finger-dot right-hand">{item.num}</span>
                    <span>{item.label}</span>
                  </span>
                ))}
              </div>
            </div>
          </>
        )}
      </main>

      {data && (
        <aside className="scales-notation-panel" aria-label="Scale notation and guitar TAB">
          <div className="scale-notation-block">
            <div className="scale-notation-heading">
              Scale Pattern up: {formatNoteSymbols(data.notesUp.join(' '))}
            </div>
            <div className="scale-staff-stage">
              <div className="scale-notes-row">
                {data.noteImagesUp.map((src, idx) => (
                  <div key={`nu-img-${idx}`} className="scale-staff-cell">
                    <img src={src} alt={data.notesUp[idx] || ''} />
                  </div>
                ))}
              </div>
              <div className="scale-tabs-row">
                {data.tabImagesUp.map((src, idx) => (
                  <div key={`tu-img-${idx}`} className="scale-staff-cell">
                    <img src={src} alt={data.guitarTabUp[idx] || ''} />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="scale-notation-block">
            <div className="scale-notation-heading">
              Scale Pattern down: {formatNoteSymbols(data.notesDown.join(' '))}
            </div>
            <div className="scale-staff-stage">
              <div className="scale-notes-row">
                {data.noteImagesDown.map((src, idx) => (
                  <div key={`nd-img-${idx}`} className="scale-staff-cell">
                    <img src={src} alt={data.notesDown[idx] || ''} />
                  </div>
                ))}
              </div>
              <div className="scale-tabs-row">
                {data.tabImagesDown.map((src, idx) => (
                  <div key={`td-img-${idx}`} className="scale-staff-cell">
                    <img src={src} alt={data.guitarTabDown[idx] || ''} />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <h2 className="scale-notation-title">
            {data.keyName} {scaleDisplayTitle}
          </h2>

          <button
            type="button"
            className="diagram-help-link scale-help-link"
            onClick={() => setShowTabHelp(true)}
          >
            Click here to see Guitar Notes, Neck and TAB diagram
          </button>
        </aside>
      )}

      {showTabHelp && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Guitar Notes, Neck and TAB diagram"
          onClick={() => setShowTabHelp(false)}
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="modal-close"
              onClick={() => setShowTabHelp(false)}
            >
              ✕ Close
            </button>
            <img
              src="/images/reference-Guitar-neck.jpg"
              alt="Guitar Notes, Neck and TAB reference"
              className="modal-img"
            />
          </div>
        </div>
      )}

      <PromoFooter />
    </div>
  );
};
