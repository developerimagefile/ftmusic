/**
 * Parses legacy PHP serialize() arrays stored in MySQL:
 * - Guitar/Ukulele string columns (str1..str6): 5-element integer arrays
 *   (0 = empty, 1..5 = finger, 6 = barre, 7 = muted X, 8 = open O)
 * - Piano knotes column: 29- or 34-element string arrays ("0", "L1".."L5", "R1".."R5")
 */

function extractKeyValuePairs(serialized: string): Array<[number, string]> {
  if (!serialized || typeof serialized !== 'string') return [];
  const start = serialized.indexOf('{');
  const end = serialized.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) return [];

  const body = serialized.slice(start + 1, end);
  const tokens = body.split(';').filter((t) => t.length > 0);
  const pairs: Array<[number, string]> = [];

  for (let i = 0; i + 1 < tokens.length; i += 2) {
    const keyToken = tokens[i];
    const valToken = tokens[i + 1];

    const keyParts = keyToken.split(':');
    const idx = Number(keyParts[1]);
    if (Number.isNaN(idx)) continue;

    const valParts = valToken.split(':');
    let value = '0';
    if (valParts[0] === 's' && valParts.length >= 3) {
      // s:len:"value"
      value = valParts.slice(2).join(':').replace(/^"|"$/g, '');
    } else if (valParts[0] === 'i' && valParts.length >= 2) {
      // i:num
      value = valParts[1];
    }
    pairs.push([idx, value]);
  }

  return pairs;
}

export function parseFretString(serialized: string): number[] {
  const result = [0, 0, 0, 0, 0];
  for (const [idx, val] of extractKeyValuePairs(serialized)) {
    if (idx >= 0 && idx < 5) {
      const num = Number(val);
      result[idx] = Number.isNaN(num) ? 0 : num;
    }
  }
  return result;
}

export function parsePianoKnotes(serialized: string): string[] {
  const result = Array.from({ length: 34 }, () => '0');
  for (const [idx, val] of extractKeyValuePairs(serialized)) {
    if (idx >= 0 && idx < 34) {
      const trimmed = val.trim();
      if (
        trimmed === '0' ||
        /^[LR][1-5]$/.test(trimmed)
      ) {
        result[idx] = trimmed;
      } else {
        result[idx] = '0';
      }
    }
  }
  return result;
}
