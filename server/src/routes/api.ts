import { Router, Request, Response } from 'express';
import { RowDataPacket } from 'mysql2';
import { pool } from '../db.js';
import { parseFretString, parsePianoKnotes } from '../phpSerialize.js';

export const apiRouter = Router();

function cleanHtmlText(raw: string): string {
  if (!raw) return '';
  return raw
    .replace(/<[^>]*>/g, '')
    .replace(/&#9839;/g, '♯')
    .replace(/&#9837;/g, '♭')
    .replace(/&#9838;/g, '♮')
    .replace(/&amp;/g, '&')
    .trim();
}

apiRouter.use((_req, res, next) => {
  res.setHeader('Cache-Control', 'public, max-age=3600');
  next();
});

apiRouter.get('/health', async (_req: Request, res: Response) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch (err) {
    console.error('Healthcheck DB error:', err);
    res.status(503).json({ status: 'error', database: 'disconnected' });
  }
});

apiRouter.get('/keys', async (_req: Request, res: Response) => {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT Id, cparent, ccpar, Sequence, KeySig, FlatOrSharp, MinKeySig, MinFlatOrSharp FROM `keys` ORDER BY Sequence ASC'
    );
    res.json(
      rows.map((r) => ({
        id: r.Id,
        name: cleanHtmlText(r.cparent),
        shortName: cleanHtmlText(r.ccpar),
        sequence: r.Sequence,
        keySig: r.KeySig,
        flatOrSharp: r.FlatOrSharp,
        minKeySig: r.MinKeySig,
        minFlatOrSharp: r.MinFlatOrSharp,
      }))
    );
  } catch (err) {
    console.error('GET /api/keys error:', err);
    res.status(500).json({ error: 'Failed to load keys' });
  }
});

apiRouter.get('/chords', async (_req: Request, res: Response) => {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT Id, cchordtitle, cctitle, cdescription, Structure, Sequence FROM `chords` ORDER BY Sequence ASC, Id ASC'
    );
    res.json(
      rows.map((r) => ({
        id: r.Id,
        title: r.cchordtitle,
        shortTitle: r.cctitle,
        description: r.cdescription,
        structure: r.Structure,
        sequence: r.Sequence,
      }))
    );
  } catch (err) {
    console.error('GET /api/chords error:', err);
    res.status(500).json({ error: 'Failed to load chords' });
  }
});

apiRouter.get('/chords/lookup', async (req: Request, res: Response) => {
  try {
    const tabIdParam = Number(req.query.tabId || 0);
    const keyIdParam = Number(req.query.keyId || 4); // Default: C (Id=4)
    const chordIdParam = Number(req.query.chordId || 1); // Default: Major (Id=1)

    let tabRow: RowDataPacket | undefined;

    if (tabIdParam > 0) {
      const [rows] = await pool.query<RowDataPacket[]>(
        `SELECT t.Id, t.KeyId, t.ChordId, t.cspelling, k.cparent AS keyName, k.ccpar AS keyShort,
                c.cchordtitle AS chordTitle, c.cctitle AS chordShort, c.cdescription AS chordDescription, c.Structure AS chordStructure
         FROM tabulatures t
         INNER JOIN \`keys\` k ON t.KeyId = k.Id
         INNER JOIN chords c ON t.ChordId = c.Id
         WHERE t.Id = ? AND t.IsLive = 1
         LIMIT 1`,
        [tabIdParam]
      );
      tabRow = rows[0];
    } else {
      const [rows] = await pool.query<RowDataPacket[]>(
        `SELECT t.Id, t.KeyId, t.ChordId, t.cspelling, k.cparent AS keyName, k.ccpar AS keyShort,
                c.cchordtitle AS chordTitle, c.cctitle AS chordShort, c.cdescription AS chordDescription, c.Structure AS chordStructure
         FROM tabulatures t
         INNER JOIN \`keys\` k ON t.KeyId = k.Id
         INNER JOIN chords c ON t.ChordId = c.Id
         WHERE t.KeyId = ? AND t.ChordId = ? AND t.IsLive = 1
         LIMIT 1`,
        [keyIdParam, chordIdParam]
      );
      tabRow = rows[0];
    }

    if (!tabRow) {
      res.status(404).json({ error: 'Chord not found for the selected key and type' });
      return;
    }

    const resolvedTabId = tabRow.Id;

    const [guitarRows] = await pool.query<RowDataPacket[]>(
      `SELECT Id, gposition, gfnumber, str1, str2, str3, str4, str5, str6,
              string1note, string2note, string3note, string4note, string5note, string6note,
              gchordfile, gchordfilea, gchordfileogg, gchordfileogga
       FROM guitarpositions
       WHERE TabId = ?
       ORDER BY gposition ASC`,
      [resolvedTabId]
    );

    const [pianoRows] = await pool.query<RowDataPacket[]>(
      `SELECT Id, pposition, knotes, pchordfile, pchordfilea, pchordfileogg, pchordfileogga
       FROM pianopositions
       WHERE TabId = ?
       ORDER BY pposition ASC`,
      [resolvedTabId]
    );

    const [ukuleleRows] = await pool.query<RowDataPacket[]>(
      `SELECT Id, uposition, ufnumber, str1, str2, str3, str4,
              string1note, string2note, string3note, string4note,
              uchordfile, uchordfilea, uchordfileogg, uchordfileogga
       FROM ukulelepositions
       WHERE TabId = ?
       ORDER BY uposition ASC`,
      [resolvedTabId]
    );

    res.json({
      tabId: resolvedTabId,
      keyId: tabRow.KeyId,
      keyName: cleanHtmlText(tabRow.keyName),
      keyShort: cleanHtmlText(tabRow.keyShort),
      chordId: tabRow.ChordId,
      chordTitle: cleanHtmlText(tabRow.chordTitle),
      chordShort: cleanHtmlText(tabRow.chordShort),
      chordDescription: cleanHtmlText(tabRow.chordDescription),
      chordStructure: cleanHtmlText(tabRow.chordStructure),
      spelling: cleanHtmlText(tabRow.cspelling),
      guitarPositions: guitarRows.map((g) => ({
        id: g.Id,
        position: g.gposition,
        fretNumber: g.gfnumber,
        strings: [
          parseFretString(g.str1),
          parseFretString(g.str2),
          parseFretString(g.str3),
          parseFretString(g.str4),
          parseFretString(g.str5),
          parseFretString(g.str6),
        ],
        stringNotes: [
          g.string1note,
          g.string2note,
          g.string3note,
          g.string4note,
          g.string5note,
          g.string6note,
        ],
        audio: {
          strummedMp3: g.gchordfile ? `/guitar_chord/${g.gchordfile}` : null,
          strummedOgg: g.gchordfileogg ? `/guitar_chord/${g.gchordfileogg}` : null,
          arpeggiatedMp3: g.gchordfilea ? `/guitar_chord/${g.gchordfilea}` : null,
          arpeggiatedOgg: g.gchordfileogga ? `/guitar_chord/${g.gchordfileogga}` : null,
        },
      })),
      pianoPositions: pianoRows.map((p) => ({
        id: p.Id,
        position: p.pposition,
        keys: parsePianoKnotes(p.knotes),
        audio: {
          chordMp3: p.pchordfile ? `/piano_chord/${p.pchordfile}` : null,
          chordOgg: p.pchordfileogg ? `/piano_chord/${p.pchordfileogg}` : null,
          arpeggiatedMp3: p.pchordfilea ? `/piano_chord/${p.pchordfilea}` : null,
          arpeggiatedOgg: p.pchordfileogga ? `/piano_chord/${p.pchordfileogga}` : null,
        },
      })),
      ukulelePositions: ukuleleRows.map((u) => ({
        id: u.Id,
        position: u.uposition,
        fretNumber: u.ufnumber,
        strings: [
          parseFretString(u.str1),
          parseFretString(u.str2),
          parseFretString(u.str3),
          parseFretString(u.str4),
        ],
        stringNotes: [u.string1note, u.string2note, u.string3note, u.string4note],
        audio: {
          strummedMp3: u.uchordfile ? `/ukulele_chord/${u.uchordfile}` : null,
          strummedOgg: u.uchordfileogg ? `/ukulele_chord/${u.uchordfileogg}` : null,
          arpeggiatedMp3: u.uchordfilea ? `/ukulele_chord/${u.uchordfilea}` : null,
          arpeggiatedOgg: u.uchordfileogga ? `/ukulele_chord/${u.uchordfileogga}` : null,
        },
      })),
    });
  } catch (err) {
    console.error('GET /api/chords/lookup error:', err);
    res.status(500).json({ error: 'Failed to load chord details' });
  }
});

apiRouter.get('/scales', async (_req: Request, res: Response) => {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT Id, ScaleTitle, ScTitle, Description, Structure, Sequence, AscendingPattern, DescendingPattern, IsMinor FROM `scales` ORDER BY Sequence ASC, Id ASC'
    );
    res.json(
      rows.map((r) => ({
        id: r.Id,
        title: r.ScaleTitle,
        shortTitle: r.ScTitle,
        description: r.Description,
        structure: r.Structure,
        sequence: r.Sequence,
        ascendingPattern: r.AscendingPattern,
        descendingPattern: r.DescendingPattern,
        isMinor: Boolean(r.IsMinor),
      }))
    );
  } catch (err) {
    console.error('GET /api/scales error:', err);
    res.status(500).json({ error: 'Failed to load scales' });
  }
});

apiRouter.get('/scales/lookup', async (req: Request, res: Response) => {
  try {
    const sfIdParam = Number(req.query.sfId || 0);
    const keyIdParam = Number(req.query.keyId || 4);
    const scaleIdParam = Number(req.query.scaleId || 1);

    let rows: RowDataPacket[];
    if (sfIdParam > 0) {
      [rows] = await pool.query<RowDataPacket[]>(
        `SELECT sf.Id, sf.KeyId, sf.ScaleId, sf.PatternUp, sf.PatternDown,
                sf.PianoFingeringUp, sf.PianoFingeringDown, sf.GuitarTabUp, sf.GuitarTabDown,
                k.cparent AS keyName, k.ccpar AS keyShort, k.KeySig, k.FlatOrSharp, k.MinKeySig, k.MinFlatOrSharp,
                s.ScaleTitle, s.ScTitle, s.Description, s.Structure, s.AscendingPattern, s.DescendingPattern, s.IsMinor
         FROM scaleformat sf
         INNER JOIN \`keys\` k ON sf.KeyId = k.Id
         INNER JOIN scales s ON sf.ScaleId = s.Id
         WHERE sf.Id = ? AND sf.IsLive = 1
         LIMIT 1`,
        [sfIdParam]
      );
    } else {
      [rows] = await pool.query<RowDataPacket[]>(
        `SELECT sf.Id, sf.KeyId, sf.ScaleId, sf.PatternUp, sf.PatternDown,
                sf.PianoFingeringUp, sf.PianoFingeringDown, sf.GuitarTabUp, sf.GuitarTabDown,
                k.cparent AS keyName, k.ccpar AS keyShort, k.KeySig, k.FlatOrSharp, k.MinKeySig, k.MinFlatOrSharp,
                s.ScaleTitle, s.ScTitle, s.Description, s.Structure, s.AscendingPattern, s.DescendingPattern, s.IsMinor
         FROM scaleformat sf
         INNER JOIN \`keys\` k ON sf.KeyId = k.Id
         INNER JOIN scales s ON sf.ScaleId = s.Id
         WHERE sf.KeyId = ? AND sf.ScaleId = ? AND sf.IsLive = 1
         LIMIT 1`,
        [keyIdParam, scaleIdParam]
      );
    }

    const row = rows[0];
    if (!row) {
      res.status(404).json({ error: 'Scale not found for the selected key and scale' });
      return;
    }

    // PatternUp/PatternDown are 2-char fixed-width note tokens (e.g. "C D E F G A B C ")
    const parseNotes = (raw: string): string[] => {
      if (!raw) return [];
      const notes: string[] = [];
      for (let i = 0; i < raw.length; i += 2) {
        const token = raw.slice(i, i + 2).trim();
        if (token) notes.push(token);
      }
      return notes;
    };

    const accidentalCode = (qual: string): string => {
      switch (qual) {
        case 'b':
        case 'n':
          return qual;
        case '#':
          return 's';
        case 'x':
          return 'ss';
        case '~':
          return 'bb';
        default:
          return '';
      }
    };

    const buildScaleNoteImages = (
      patternUp: string,
      patternDown: string
    ): { noteImagesUp: string[]; noteImagesDown: string[] } => {
      const noteImagesUp: string[] = [];
      const noteImagesDown: string[] = [];
      let sfx = '';
      let lastNote = '';

      for (let i = 0; i < patternUp.length; i += 2) {
        const token = patternUp.slice(i, i + 2);
        const note = token[0] || '';
        const qual = token[1] || ' ';
        if (!note.trim()) continue;

        if (i > 1 && note === 'C' && lastNote !== 'C') {
          sfx = sfx === '' ? '2' : '3';
        }
        lastNote = note;
        noteImagesUp.push(`/images/scaleNotes/${note}${accidentalCode(qual)}${sfx}.png`);
      }

      for (let i = 0; i < patternDown.length; i += 2) {
        const token = patternDown.slice(i, i + 2);
        const note = token[0] || '';
        const qual = token[1] || ' ';
        if (!note.trim()) continue;

        noteImagesDown.push(`/images/scaleNotes/${note}${accidentalCode(qual)}${sfx}.png`);

        if (i + 2 < patternDown.length) {
          const nextNote = patternDown[i + 2] || '';
          if (note === 'C' && nextNote !== 'C') {
            if (sfx === '3') sfx = '2';
            else if (sfx === '2') sfx = '';
          }
        }
      }

      return { noteImagesUp, noteImagesDown };
    };

    const reverseGuitarString = (s: string): string => {
      const map: Record<string, string> = {
        '6': '1',
        '5': '2',
        '4': '3',
        '3': '4',
        '2': '5',
        '1': '6',
      };
      return map[s] || s;
    };

    const parseScaleTabs = (raw: string): { tabs: string[]; tabImages: string[] } => {
      const tabs: string[] = [];
      const tabImages: string[] = [];
      if (!raw) return { tabs, tabImages };
      for (let i = 0; i + 2 < raw.length; i += 3) {
        const strNum = reverseGuitarString(raw[i]);
        const fret = raw.slice(i + 1, i + 3).trim();
        if (!strNum || !fret) continue;
        const token = `${strNum}-${fret}`;
        tabs.push(token);
        tabImages.push(`/images/scaleTabs/s${token}.png`);
      }
      return { tabs, tabImages };
    };

    const keyRootMidi: Record<string, number> = {
      C: 24,
      'C#/Db': 25,
      D: 26,
      'D#/Eb': 27,
      E: 28,
      F: 29,
      'F#/Gb': 30,
      G: 31,
      'G#/Ab': 32,
      A: 33,
      'A#/Bb': 34,
      B: 35,
    };

    const notesUp = parseNotes(row.PatternUp);
    const notesDown = parseNotes(row.PatternDown);
    const { noteImagesUp, noteImagesDown } = buildScaleNoteImages(
      row.PatternUp || '',
      row.PatternDown || ''
    );
    const tabUp = parseScaleTabs(row.GuitarTabUp || '');
    const tabDown = parseScaleTabs(row.GuitarTabDown || '');
    const pianoFingeringUp = row.PianoFingeringUp
      ? row.PianoFingeringUp.trim().split('')
      : [];
    const pianoFingeringDown = row.PianoFingeringDown
      ? row.PianoFingeringDown.trim().split('')
      : [];

    const pianoKeys = Array<string>(25).fill('');
    const rootMidi = keyRootMidi[cleanHtmlText(row.keyShort)] ?? 24;
    const ascPattern = String(row.AscendingPattern || '');
    let currentMidi = rootMidi;
    for (let i = 0; i < notesUp.length; i++) {
      if (i > 0) {
        currentMidi += Number(ascPattern[i - 1] || 0);
      }
      const img = noteImagesUp[i] || '';
      let adjustedMidi = currentMidi;
      if (img.includes('ss')) adjustedMidi += 1;
      else if (img.includes('bb')) adjustedMidi -= 1;

      const idx = adjustedMidi - 24;
      const finger = pianoFingeringUp[i];
      if (idx >= 0 && idx < 25 && finger) {
        pianoKeys[idx] = finger;
      }
    }

    res.json({
      sfId: row.Id,
      keyId: row.KeyId,
      keyName: cleanHtmlText(row.keyName),
      keyShort: cleanHtmlText(row.keyShort),
      scaleId: row.ScaleId,
      scaleTitle: cleanHtmlText(row.ScaleTitle),
      scaleShort: cleanHtmlText(row.ScTitle),
      description: cleanHtmlText(row.Description),
      structure: row.Structure,
      isMinor: Boolean(row.IsMinor),
      keySig: row.IsMinor ? row.MinKeySig : row.KeySig,
      flatOrSharp: row.IsMinor ? row.MinFlatOrSharp : row.FlatOrSharp,
      patternUpRaw: row.PatternUp,
      patternDownRaw: row.PatternDown,
      notesUp,
      notesDown,
      noteImagesUp,
      noteImagesDown,
      pianoFingeringUp,
      pianoFingeringDown,
      pianoKeys,
      guitarTabUp: tabUp.tabs,
      guitarTabDown: tabDown.tabs,
      tabImagesUp: tabUp.tabImages,
      tabImagesDown: tabDown.tabImages,
      audio: {
        pianoMp3: `/scales/${row.Id}p.mp3`,
        pianoOgg: `/scales/${row.Id}p.ogg`,
        guitarMp3: `/scales/${row.Id}g.mp3`,
        guitarOgg: `/scales/${row.Id}g.ogg`,
      },
    });
  } catch (err) {
    console.error('GET /api/scales/lookup error:', err);
    res.status(500).json({ error: 'Failed to load scale details' });
  }
});

apiRouter.get('/examples', async (req: Request, res: Response) => {
  try {
    const pageParam = req.query.page ? Number(req.query.page) : null;

    if (pageParam !== null && !Number.isNaN(pageParam) && pageParam > 0) {
      const [rows] = await pool.query<RowDataPacket[]>(
        `SELECT Id, Title, Description, AudioFile, Imagefile, PageStart, PageEnd
         FROM examples
         WHERE (PageStart = ? OR PageEnd = ?) AND IsLive = 1
         LIMIT 1`,
        [pageParam, pageParam]
      );
      const row = rows[0];
      if (!row) {
        res.status(404).json({ error: 'This page has no example.', page: pageParam });
        return;
      }
      res.json({
        id: row.Id,
        title: row.Title,
        description: row.Description,
        audioUrl: row.AudioFile ? `/examplesAudio/${row.AudioFile}` : null,
        imageUrl: row.Imagefile ? `/examplesImages/${row.Imagefile}` : null,
        pageStart: row.PageStart,
        pageEnd: row.PageEnd,
      });
      return;
    }

    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT Id, Title, Description, AudioFile, Imagefile, PageStart, PageEnd
       FROM examples
       WHERE IsLive = 1
       ORDER BY PageStart ASC, Id ASC`
    );
    res.json(
      rows.map((row) => ({
        id: row.Id,
        title: row.Title,
        description: row.Description,
        audioUrl: row.AudioFile ? `/examplesAudio/${row.AudioFile}` : null,
        imageUrl: row.Imagefile ? `/examplesImages/${row.Imagefile}` : null,
        pageStart: row.PageStart,
        pageEnd: row.PageEnd,
      }))
    );
  } catch (err) {
    console.error('GET /api/examples error:', err);
    res.status(500).json({ error: 'Failed to load examples' });
  }
});
