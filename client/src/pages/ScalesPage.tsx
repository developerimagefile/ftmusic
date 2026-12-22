import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Play, Volume2 } from 'lucide-react';
import { api } from '../api/client';
import { useAudioPlayer } from '../hooks/useAudioPlayer';
import { KeySidebar } from '../components/KeySidebar';
import { PromoFooter } from '../components/PromoFooter';
import type { MusicKey, ScaleLookupResult, ScaleType } from '../types/music';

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

  return (
    <div className="workspace-grid scales-layout">
      <KeySidebar
        keys={keys}
        selectedKeyId={data?.keyId ?? keyId}
        onSelectKey={(id) => updateSelection(id, data?.scaleId ?? scaleId)}
      />

      <main className="main-content scales-main">
        <p className="intro-lead">
          <span className="text-brand">Scales &amp; Modes</span> — view ascending and descending
          patterns, piano fingerings, and guitar TAB for every key.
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

        {error && <div className="status-banner is-error">{error}</div>}
        {loading && !data && <div className="status-banner">Loading scale data…</div>}

        {data && (
          <>
            <div className="chord-header-row">
              <div className="chord-title-block">
                <h1 className="chord-heading">
                  <span className="chord-key-big">{data.keyName}</span>{' '}
                  <span className="chord-type-title">
                    {data.description || data.scaleTitle.trim() || data.scaleShort}
                  </span>
                </h1>
                {data.structure && (
                  <p className="chord-spelling">
                    Scale Formula: <span>{data.structure}</span>
                  </p>
                )}
              </div>

              <Link to={`/chords?keyId=${data.keyId}`} className="view-scales-pill">
                <span>View Chords</span>
                <span className="pill-play-circle">
                  <Play size={12} fill="currentColor" />
                </span>
              </Link>
            </div>

            {data.description && <p className="scale-desc">{data.description}</p>}

            <div className="audio-controls-row">
              <div className="audio-group">
                <h2 className="audio-group-title">Hear Scale</h2>
                <div className="audio-btn-pair">
                  <button
                    type="button"
                    className={`audio-btn ${activeId === 'scale-piano' ? 'playing' : ''}`}
                    onClick={() =>
                      play('scale-piano', data.audio.pianoMp3, data.audio.pianoOgg)
                    }
                  >
                    <Volume2 size={16} />
                    <span>Piano</span>
                  </button>
                  <button
                    type="button"
                    className={`audio-btn ${activeId === 'scale-guitar' ? 'playing' : ''}`}
                    onClick={() =>
                      play('scale-guitar', data.audio.guitarMp3, data.audio.guitarOgg)
                    }
                  >
                    <Volume2 size={16} />
                    <span>Guitar</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="scale-cards-grid">
              <section className="scale-card">
                <h3 className="scale-card-title">
                  Ascending: <span>{formatNoteSymbols(data.notesUp.join('  '))}</span>
                </h3>
                <div className="scale-table-scroll">
                  <table className="scale-pattern-table">
                    <tbody>
                      <tr>
                        <th>Notes</th>
                        {data.notesUp.map((n, idx) => (
                          <td key={`nu-${idx}`}>{formatNoteSymbols(n)}</td>
                        ))}
                      </tr>
                      {data.pianoFingeringUp.length > 0 && (
                        <tr>
                          <th>Piano Finger (RH)</th>
                          {data.notesUp.map((_, idx) => (
                            <td key={`pfu-${idx}`} className="finger-cell">
                              {data.pianoFingeringUp[idx] || '—'}
                            </td>
                          ))}
                        </tr>
                      )}
                      {data.guitarTabUp.length > 0 && (
                        <tr>
                          <th>Guitar TAB (Str/Fret)</th>
                          {data.guitarTabUp.map((tab, idx) => (
                            <td key={`gtu-${idx}`} className="tab-cell">
                              {tab}
                            </td>
                          ))}
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>

              <section className="scale-card">
                <h3 className="scale-card-title">
                  Descending: <span>{formatNoteSymbols(data.notesDown.join('  '))}</span>
                </h3>
                <div className="scale-table-scroll">
                  <table className="scale-pattern-table">
                    <tbody>
                      <tr>
                        <th>Notes</th>
                        {data.notesDown.map((n, idx) => (
                          <td key={`nd-${idx}`}>{formatNoteSymbols(n)}</td>
                        ))}
                      </tr>
                      {data.pianoFingeringDown.length > 0 && (
                        <tr>
                          <th>Piano Finger (RH)</th>
                          {data.notesDown.map((_, idx) => (
                            <td key={`pfd-${idx}`} className="finger-cell">
                              {data.pianoFingeringDown[idx] || '—'}
                            </td>
                          ))}
                        </tr>
                      )}
                      {data.guitarTabDown.length > 0 && (
                        <tr>
                          <th>Guitar TAB (Str/Fret)</th>
                          {data.guitarTabDown.map((tab, idx) => (
                            <td key={`gtd-${idx}`} className="tab-cell">
                              {tab}
                            </td>
                          ))}
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>

            <button
              type="button"
              className="diagram-help-link"
              onClick={() => setShowTabHelp(true)}
            >
              Click here to see Guitar Notes, Neck and TAB diagram
            </button>
          </>
        )}
      </main>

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
