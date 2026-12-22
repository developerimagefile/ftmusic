import React from 'react';

interface PianoKeyboardProps {
  /** 34-element array: "0", "L1".."L5", "R1".."R5" */
  keys: string[];
  onPlayNote: (keyIndex: number) => void;
}

const WHITE_KEYS = [
  { index: 0, label: 'C' },
  { index: 2, label: 'D' },
  { index: 4, label: 'E' },
  { index: 5, label: 'F' },
  { index: 7, label: 'G' },
  { index: 9, label: 'A' },
  { index: 11, label: 'B' },
  { index: 12, label: 'C (middle)' },
  { index: 14, label: 'D' },
  { index: 16, label: 'E' },
  { index: 17, label: 'F' },
  { index: 19, label: 'G' },
  { index: 21, label: 'A' },
  { index: 23, label: 'B' },
  { index: 24, label: 'C' },
  { index: 26, label: 'D' },
  { index: 28, label: 'E' },
  { index: 29, label: 'F' },
  { index: 31, label: 'G' },
  { index: 33, label: 'A' },
];

// Horizontal centers (% of 605px width) matching piano_bg.jpg black key positions
const BLACK_KEYS: Array<{ index: number; leftPct: number }> = [
  { index: 1, leftPct: 5.2 },
  { index: 3, leftPct: 10.1 },
  { index: 6, leftPct: 20.0 },
  { index: 8, leftPct: 24.9 },
  { index: 10, leftPct: 29.8 },
  { index: 13, leftPct: 39.7 },
  { index: 15, leftPct: 44.6 },
  { index: 18, leftPct: 54.5 },
  { index: 20, leftPct: 59.4 },
  { index: 22, leftPct: 64.3 },
  { index: 25, leftPct: 74.2 },
  { index: 27, leftPct: 79.1 },
  { index: 30, leftPct: 89.0 },
  { index: 32, leftPct: 93.9 },
];

function renderFingerBadge(val: string | undefined) {
  if (!val || val === '0') return null;
  const hand = val[0];
  const finger = val.slice(1);
  const isLeft = hand === 'L';
  return (
    <span
      className={`piano-finger-dot ${isLeft ? 'left-hand' : 'right-hand'}`}
      title={`${isLeft ? 'Left' : 'Right'} hand finger ${finger}`}
    >
      {finger}
    </span>
  );
}

export const PianoKeyboard: React.FC<PianoKeyboardProps> = ({ keys, onPlayNote }) => {
  return (
    <div className="piano-wrapper">
      <div className="piano-image-stage" role="group" aria-label="Piano chord keyboard">
        <img
          src="/images/piano_bg.jpg"
          alt="Piano keyboard C to A"
          className="piano-bg-img"
        />

        {/* White key hitboxes + finger dots */}
        {WHITE_KEYS.map((wk, posIdx) => {
          const val = keys[wk.index];
          const leftPct = ((posIdx + 0.5) / WHITE_KEYS.length) * 100;
          return (
            <button
              key={wk.index}
              type="button"
              className="piano-key-overlay is-white"
              style={{ left: `${leftPct}%` }}
              onClick={() => onPlayNote(wk.index)}
              aria-label={`Piano key ${wk.label}`}
            >
              {renderFingerBadge(val)}
            </button>
          );
        })}

        {/* Black key hitboxes + finger dots */}
        {BLACK_KEYS.map((bk) => {
          const val = keys[bk.index];
          return (
            <button
              key={bk.index}
              type="button"
              className="piano-key-overlay is-black"
              style={{ left: `${bk.leftPct}%` }}
              onClick={() => onPlayNote(bk.index)}
              aria-label={`Piano sharp/flat key ${bk.index}`}
            >
              {renderFingerBadge(val)}
            </button>
          );
        })}
      </div>

      <div className="piano-legend">
        <div className="legend-item">
          <span className="legend-dot left-hand" />
          <span>Suggested left hand fingering</span>
        </div>
        <div className="legend-item">
          <span className="legend-dot right-hand" />
          <span>Suggested right hand fingering</span>
        </div>
      </div>
    </div>
  );
};
