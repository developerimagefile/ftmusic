import React, { useState } from 'react';
import { Facebook, Instagram, Youtube } from 'lucide-react';
import type { FretPosition } from '../types/music';

interface FretboardPanelProps {
  instrument: 'guitar' | 'ukulele';
  onInstrumentChange: (inst: 'guitar' | 'ukulele') => void;
  guitarPositions: FretPosition[];
  ukulelePositions: FretPosition[];
  selectedPosition: number;
  isLeftHanded: boolean;
  onSelectPosition: (pos: number, leftHanded: boolean) => void;
  onPlayStringNote?: (noteCode: string) => void;
}

const ORDINALS = ['1st', '2nd', '3rd', '4th', '5th', '6th'];

export const FretboardPanel: React.FC<FretboardPanelProps> = ({
  instrument,
  onInstrumentChange,
  guitarPositions,
  ukulelePositions,
  selectedPosition,
  isLeftHanded,
  onSelectPosition,
  onPlayStringNote,
}) => {
  const [showHelp, setShowHelp] = useState(false);

  const positions = instrument === 'guitar' ? guitarPositions : ukulelePositions;
  const activePos =
    positions.find((p) => p.position === selectedPosition) || positions[0] || null;
  const stringCount = instrument === 'guitar' ? 6 : 4;

  const stringOrder = Array.from({ length: stringCount }, (_, i) =>
    isLeftHanded ? stringCount - 1 - i : i
  );

  const bgUrl =
    instrument === 'guitar'
      ? isLeftHanded
        ? '/images/guitar_bg2L.jpg'
        : '/images/guitar_bg2.jpg'
      : isLeftHanded
      ? '/images/ukulele_bg2L.jpg'
      : '/images/ukulele_bg2.jpg';

  const nutUrl =
    instrument === 'guitar'
      ? isLeftHanded
        ? '/images/guitar_bg_overL.jpg'
        : '/images/guitar_bg_over.jpg'
      : isLeftHanded
      ? '/images/ukulele_bg_overL.jpg'
      : '/images/ukulele_bg_over.jpg';

  return (
    <aside className="fretboard-panel" aria-label="Guitar and Ukulele Positions">
      <div className="instrument-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={instrument === 'guitar'}
          className={`instrument-tab ${instrument === 'guitar' ? 'active' : ''}`}
          onClick={() => onInstrumentChange('guitar')}
        >
          Guitar Positions
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={instrument === 'ukulele'}
          className={`instrument-tab ${instrument === 'ukulele' ? 'active' : ''}`}
          onClick={() => onInstrumentChange('ukulele')}
        >
          Ukulele Positions
        </button>
      </div>

      {positions.length === 0 ? (
        <div className="empty-voicing">
          <p>
            {instrument === 'ukulele'
              ? 'Ukulele chords appear only on the basic chords highlighted in our Pick Up and Play Ukulele print book.'
              : 'No guitar voicings available for this chord.'}
          </p>
        </div>
      ) : (
        <>
          <div className="position-selector" aria-label="Chord positions">
            {positions.map((pos, idx) => {
              const label = ORDINALS[idx] || `${pos.position}`;
              const isActive = activePos?.position === pos.position && !isLeftHanded;
              return (
                <button
                  key={`rh-${pos.id}`}
                  type="button"
                  className={`pos-btn ${isActive ? 'active' : ''}`}
                  onClick={() => onSelectPosition(pos.position, false)}
                >
                  {label}
                </button>
              );
            })}
            {positions.map((pos, idx) => {
              const label = `${ORDINALS[idx] || pos.position} LH`;
              const isActive = activePos?.position === pos.position && isLeftHanded;
              return (
                <button
                  key={`lh-${pos.id}`}
                  type="button"
                  className={`pos-btn ${isActive ? 'active' : ''}`}
                  onClick={() => onSelectPosition(pos.position, true)}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {activePos && (
            <div className="fretboard-stage">
              {/* Open / Muted string markers */}
              <div
                className={`string-markers-row ${isLeftHanded ? 'is-lh' : ''}`}
                style={{ gridTemplateColumns: `repeat(${stringCount}, 1fr)` }}
              >
                {stringOrder.map((sIdx) => {
                  const firstFretVal = activePos.strings[sIdx]?.[0] ?? 0;
                  const noteCode = activePos.stringNotes[sIdx];
                  const isMuted = firstFretVal === 7;
                  const isOpen = firstFretVal === 8;
                  return (
                    <button
                      key={`marker-${sIdx}`}
                      type="button"
                      className="string-marker-btn"
                      disabled={isMuted || !onPlayStringNote || !noteCode}
                      onClick={() => noteCode && onPlayStringNote?.(noteCode)}
                      title={
                        isMuted
                          ? 'Muted string'
                          : isOpen
                          ? 'Open string (click to hear)'
                          : 'Click to hear string'
                      }
                    >
                      {isMuted ? (
                        <span className="marker-x">X</span>
                      ) : isOpen ? (
                        <span className="marker-o">O</span>
                      ) : (
                        <span className="marker-empty">&nbsp;</span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className={`fretboard-body ${isLeftHanded ? 'is-lh' : ''}`}>
                <div className="bass-label-col">
                  {activePos.fretNumber > 1 && (
                    <span className="fret-number-badge">{activePos.fretNumber}</span>
                  )}
                </div>

                <div
                  className="fretboard-grid-bg"
                  style={{ backgroundImage: `url(${bgUrl})` }}
                >
                  <div
                    className="fretboard-nut-row"
                    style={
                      activePos.fretNumber === 1
                        ? { backgroundImage: `url(${nutUrl})` }
                        : undefined
                    }
                  />

                  {/* 5 Fret rows */}
                  {[0, 1, 2, 3, 4].map((fretIdx) => {
                    const rowVals = stringOrder.map(
                      (sIdx) => activePos.strings[sIdx]?.[fretIdx] ?? 0
                    );
                    const firstBarrePos = rowVals.indexOf(6);
                    const lastBarrePos = rowVals.lastIndexOf(6);
                    let barreStyle: React.CSSProperties | undefined;

                    if (firstBarrePos !== -1) {
                      const hasLeftDot =
                        firstBarrePos > 0 &&
                        rowVals[firstBarrePos - 1] >= 1 &&
                        rowVals[firstBarrePos - 1] <= 5;
                      const hasRightDot =
                        lastBarrePos < stringCount - 1 &&
                        rowVals[lastBarrePos + 1] >= 1 &&
                        rowVals[lastBarrePos + 1] <= 5;
                      const startPct =
                        ((hasLeftDot ? firstBarrePos - 0.5 : firstBarrePos + 0.15) /
                          stringCount) *
                        100;
                      const endPct =
                        ((hasRightDot ? lastBarrePos + 1.5 : lastBarrePos + 0.85) /
                          stringCount) *
                        100;
                      barreStyle = {
                        left: `${startPct}%`,
                        width: `${endPct - startPct}%`,
                      };
                    }

                    return (
                      <div
                        key={`fret-${fretIdx}`}
                        className="fret-row-overlay"
                        style={{ gridTemplateColumns: `repeat(${stringCount}, 1fr)` }}
                      >
                        {barreStyle && <div className="barre-bar" style={barreStyle} />}
                        {stringOrder.map((sIdx) => {
                          const val = activePos.strings[sIdx]?.[fretIdx] ?? 0;
                          const noteCode = activePos.stringNotes[sIdx];
                          const showDot = val >= 1 && val <= 5;
                          return (
                            <div key={`cell-${sIdx}-${fretIdx}`} className="fret-cell">
                              {showDot && (
                                <button
                                  type="button"
                                  className="finger-dot"
                                  onClick={() => noteCode && onPlayStringNote?.(noteCode)}
                                  title={`Finger ${val}`}
                                >
                                  {val}
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </>
      )}

      <button
        type="button"
        className="diagram-help-link"
        onClick={() => setShowHelp(true)}
      >
        Click here to see how to use this diagram
      </button>

      <div className="social-row" aria-label="Social media">
        <a
          href="https://www.facebook.com/FlameTreeMusic/"
          target="_blank"
          rel="noreferrer"
          aria-label="Facebook"
        >
          <Facebook size={18} />
        </a>
        <a
          href="https://www.instagram.com/flametreepublishing/"
          target="_blank"
          rel="noreferrer"
          aria-label="Instagram"
        >
          <Instagram size={18} />
        </a>
        <a
          href="https://twitter.com/flametreemusic"
          target="_blank"
          rel="noreferrer"
          aria-label="X"
        >
          <span className="x-icon">𝕏</span>
        </a>
        <a
          href="https://www.youtube.com/user/flametreepublishing"
          target="_blank"
          rel="noreferrer"
          aria-label="YouTube"
        >
          <Youtube size={20} />
        </a>
      </div>

      {showHelp && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="How to use this diagram"
          onClick={() => setShowHelp(false)}
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="modal-close"
              onClick={() => setShowHelp(false)}
              aria-label="Close diagram guide"
            >
              ✕ Close
            </button>
            <img
              src={
                instrument === 'ukulele'
                  ? '/images/Key_to_ukelene_diagram.jpg'
                  : '/images/Key_to_Guitar_diagram.jpg'
              }
              alt="Key to chord diagram"
              className="modal-img"
            />
          </div>
        </div>
      )}
    </aside>
  );
};
