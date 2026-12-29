export interface MusicKey {
  id: number;
  name: string;
  shortName: string;
  sequence: number;
  keySig: string;
  flatOrSharp: string;
  minKeySig: string;
  minFlatOrSharp: string;
}

export interface ChordType {
  id: number;
  title: string;
  shortTitle: string;
  description: string;
  structure: string;
  sequence: number;
}

export interface FretPosition {
  id: number;
  position: number;
  fretNumber: number;
  strings: number[][]; // [stringIndex][fret0..4] -> 0 empty, 1..5 finger, 6 barre, 7 muted X, 8 open O
  stringNotes: string[];
  audio: {
    strummedMp3: string | null;
    strummedOgg: string | null;
    arpeggiatedMp3: string | null;
    arpeggiatedOgg: string | null;
  };
}

export interface PianoPosition {
  id: number;
  position: number;
  keys: string[]; // 34-element array: "0", "L1".."L5", "R1".."R5"
  audio: {
    chordMp3: string | null;
    chordOgg: string | null;
    arpeggiatedMp3: string | null;
    arpeggiatedOgg: string | null;
  };
}

export interface ChordLookupResult {
  tabId: number;
  keyId: number;
  keyName: string;
  keyShort: string;
  chordId: number;
  chordTitle: string;
  chordShort: string;
  chordDescription: string;
  chordStructure: string;
  spelling: string;
  guitarPositions: FretPosition[];
  pianoPositions: PianoPosition[];
  ukulelePositions: FretPosition[];
}

export interface ScaleType {
  id: number;
  title: string;
  shortTitle: string;
  description: string;
  structure: string;
  sequence: number;
  ascendingPattern: string | null;
  descendingPattern: string | null;
  isMinor: boolean;
}

export interface ScaleLookupResult {
  sfId: number;
  keyId: number;
  keyName: string;
  keyShort: string;
  scaleId: number;
  scaleTitle: string;
  scaleShort: string;
  description: string;
  structure: string;
  isMinor: boolean;
  keySig: string;
  flatOrSharp: string;
  patternUpRaw: string;
  patternDownRaw: string;
  notesUp: string[];
  notesDown: string[];
  noteImagesUp: string[];
  noteImagesDown: string[];
  pianoFingeringUp: string[];
  pianoFingeringDown: string[];
  pianoKeys: string[];
  guitarTabUp: string[];
  guitarTabDown: string[];
  tabImagesUp: string[];
  tabImagesDown: string[];
  audio: {
    pianoMp3: string;
    pianoOgg: string;
    guitarMp3: string;
    guitarOgg: string;
  };
}

export interface BookExample {
  id: number;
  title: string;
  description: string;
  audioUrl: string | null;
  imageUrl: string | null;
  pageStart: number;
  pageEnd: number;
}
