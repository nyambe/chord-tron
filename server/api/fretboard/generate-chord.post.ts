// Full 25-fret fretboard data
const FRETBOARD = {
  strings: [
    { string: 6, tuning: "E2", notes: ["E2","F2","F#2","G2","G#2","A2","A#2","B2","C3","C#3","D3","D#3","E3","F3","F#3","G3","G#3","A3","A#3","B3","C4","C#4","D4","D#4","E4"] },
    { string: 5, tuning: "A2", notes: ["A2","A#2","B2","C3","C#3","D3","D#3","E3","F3","F#3","G3","G#3","A3","A#3","B3","C4","C#4","D4","D#4","E4","F4","F#4","G4","G#4","A4"] },
    { string: 4, tuning: "D3", notes: ["D3","D#3","E3","F3","F#3","G3","G#3","A3","A#3","B3","C4","C#4","D4","D#4","E4","F4","F#4","G4","G#4","A4","A#4","B4","C5","C#5","D5"] },
    { string: 3, tuning: "G3", notes: ["G3","G#3","A3","A#3","B3","C4","C#4","D4","D#4","E4","F4","F#4","G4","G#4","A4","A#4","B4","C5","C#5","D5","D#5","E5","F5","F#5","G5"] },
    { string: 2, tuning: "B3", notes: ["B3","C4","C#4","D4","D#4","E4","F4","F#4","G4","G#4","A4","A#4","B4","C5","C#5","D5","D#5","E5","F5","F#5","G5","G#5","A5","A#5","B5"] },
    { string: 1, tuning: "E4", notes: ["E4","F4","F#4","G4","G#4","A4","A#4","B4","C5","C#5","D5","D#5","E5","F5","F#5","G5","G#5","A5","A#5","B5","C6","C#6","D6","D#6","E6"] },
  ]
};

/**
 * Generate a VexChord-style voicing
 * @param {Object} opts
 * @param {number} [opts.string=2] - the highest-pitched string NUMBER to use (1–6)
 * @param {string[]} opts.notes - array of note names (e.g. ["A","C"]), up to 4
 * @param {boolean} [opts.harmony=false] - if true, reverses the assignment direction
 * @returns {{ chord: (number|string|(string[]))[][], position: number }}
 */
function generateVexChord({ string: highestString = 2, notes = [], harmony = false } = {}) {
  if (!Array.isArray(notes)) throw new TypeError("`notes` must be an array");
  if (notes.length < 1 || notes.length > 4) throw new RangeError("`notes` length must be 1–4");
  if (highestString < 1 || highestString > 6) throw new RangeError("`string` must be 1–6");

  // Clean notes (remove annotations like "(low)")
  const cleanNotes = notes.map(note => note.replace(/\([^)]*\)/g, ''));

  // assign each note to a string
  const assignment = cleanNotes.map((note, i) => {
    const idx = harmony ? i : (cleanNotes.length - 1 - i);
    const strNum = highestString + idx;
    if (strNum < 1 || strNum > 6) {
      throw new RangeError(`Note "${note}" would go to string ${strNum}, which is out of range`);
    }
    return { note, string: strNum };
  });

  // find frets
  const placed = new Map();
  const frets = [];
  for (const { note, string: strNum } of assignment) {
    const stringDef = FRETBOARD.strings.find(s => s.string === strNum);
    // match ignoring octave (e.g. "C" matches "C3","C4",…)
    const fret = stringDef.notes.findIndex(n => n.replace(/\d+$/, "") === note);
    if (fret < 0) throw new Error(`"${note}" not found on string ${strNum}`);
    frets.push(fret);
    placed.set(strNum, { fret, label: note });
  }

  // enforce max span to fit within 5-fret VexChord window
  const minF = Math.min(...frets), maxF = Math.max(...frets);
  const maxSpan = 4; // VexChord shows 5 frets (position + 4)
  if (maxF - minF > maxSpan) {
    throw new Error(`Fret span ${maxF - minF} exceeds max ${maxSpan} for ${cleanNotes.length} notes`);
  }

  // position = lowest fret > 1, else 1
  const position = minF > 1 ? minF : 1;

  // build chord array (strings 1→6) with relative fret numbers
  const chord = [];
  for (let s = 1; s <= 6; s++) {
    if (placed.has(s)) {
      const { fret, label } = placed.get(s);
      // Convert absolute fret to relative fret within the 5-fret window
      const relativeFret = fret - position + 1;
      chord.push([s, relativeFret, label]);
    } else {
      chord.push([s, "x"]);
    }
  }

  return { chord, position };
}

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event);
    const { notes, targetString, harmony = false } = body;
    
    if (!notes || !Array.isArray(notes)) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Notes array is required'
      });
    }

    if (!targetString || targetString < 1 || targetString > 6) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Target string must be between 1 and 6'
      });
    }

    const result = generateVexChord({
      string: targetString,
      notes,
      harmony
    });

    return {
      success: true,
      chordData: result
    };
  } catch (error) {
    console.error('Error generating chord:', error);
    
    throw createError({
      statusCode: 500,
      statusMessage: error.message || 'Failed to generate chord'
    });
  }
});