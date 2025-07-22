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
function generateVexChord({ string: highestString = 2, notes = [], harmony = false }: {
  string?: number;
  notes?: string[];
  harmony?: boolean;
} = {}) {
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

  // find frets - choose the best fret position for each note
  const placed = new Map();
  const frets: number[] = [];
  for (const { note, string: strNum } of assignment) {
    const stringDef = FRETBOARD.strings.find(s => s.string === strNum);
    if (!stringDef) {
      throw new Error(`String ${strNum} not found in fretboard data`);
    }
    
    // Find all possible fret positions for this note
    const possibleFrets: number[] = [];
    stringDef.notes.forEach((n, fretIndex) => {
      if (n.replace(/\d+$/, "") === note) {
        possibleFrets.push(fretIndex);
      }
    });
    
    if (possibleFrets.length === 0) {
      throw new Error(`"${note}" not found on string ${strNum}`);
    }
    
    // Choose the best fret: prefer 5-12th fret range, then closest to middle positions
    let bestFret = possibleFrets[0];
    for (const fret of possibleFrets) {
      // Prefer frets in the 0-14 range (common playing area)
      if (fret >= 0 && fret <= 22) {
        bestFret = fret;
        break;
      }
      // If no 5-12 fret available, prefer middle positions over open strings
      // if (fret > 0 && fret < 15) {
      //   bestFret = fret;
      // }
    }
    
    frets.push(bestFret);
    placed.set(strNum, { fret: bestFret, label: note });
  }

  // Check and fix span if fretted notes exceed 6-fret distance
  let frettedNotes = frets.filter(f => f > 0);
  if (frettedNotes.length > 1) {
    let fretDistance = Math.max(...frettedNotes) - Math.min(...frettedNotes);
    
    // If span > 6, try to transpose notes to different octaves
    if (fretDistance > 6) {
      console.log(`Initial fret span ${fretDistance} exceeds 6 frets, attempting octave transposition`);
      
      // Try different octave combinations for each note
      for (const { note, string: strNum } of assignment) {
        const stringDef = FRETBOARD.strings.find(s => s.string === strNum);
        if (!stringDef) continue;
        
                 // Get all possible fret positions for this note
         const allFrets: number[] = [];
         stringDef.notes.forEach((n, fretIndex) => {
           if (n.replace(/\d+$/, "") === note) {
             allFrets.push(fretIndex);
           }
         });
        
        // Try each alternative fret position
        for (const altFret of allFrets) {
          if (altFret === placed.get(strNum)?.fret) continue; // Skip current fret
          
          // Temporarily update this note's fret
          const originalFret = placed.get(strNum)?.fret;
          placed.set(strNum, { fret: altFret, label: note });
          
                     // Recalculate frets array
           const newFrets: number[] = [];
           for (const { string: s } of assignment) {
             newFrets.push(placed.get(s)?.fret || 0);
           }
          
          // Check new span
          const newFrettedNotes = newFrets.filter(f => f > 0);
          if (newFrettedNotes.length > 1) {
            const newDistance = Math.max(...newFrettedNotes) - Math.min(...newFrettedNotes);
            if (newDistance <= 6) {
              // Found a good combination, update frets array and break
              frets.splice(0, frets.length, ...newFrets);
              frettedNotes = newFrettedNotes;
              fretDistance = newDistance;
              console.log(`Transposed ${note} to fret ${altFret}, new span: ${fretDistance}`);
              break;
            }
          }
          
          // Restore original if this didn't work
          placed.set(strNum, { fret: originalFret, label: note });
        }
        
        // If we found a good span, no need to try other notes
        if (fretDistance <= 6) break;
      }
    }
  }

  // get fret range for positioning
  const minF = Math.min(...frets), maxF = Math.max(...frets);
  
  // Position calculation - handle open strings correctly
  let position = 1;
  if (frets.some(f => f === 0)) {
    // If we have open strings, position should be 0 or 1
    const hasOnlyOpenStrings = frets.every(f => f === 0);
    position = hasOnlyOpenStrings ? 0 : Math.max(1, Math.min(...frets.filter(f => f > 0)));
  } else {
    // No open strings, use minimum fret
    position = frettedNotes.length > 0 ? Math.min(...frettedNotes) : 1;
  }

  // build chord array (strings 1→6) with relative fret numbers from position
  const chord = [];
  for (let s = 1; s <= 6; s++) {
    if (placed.has(s)) {
      const { fret, label } = placed.get(s);
      
      // Handle open strings correctly
      if (fret === 0) {
        chord.push([s, 0, label]);
      } else {
        const relativeFret = position === 0 ? fret : fret - position + 1;
        
        // If relative fret is negative, find closest alternative octave of the same note
        if (relativeFret < 0) {
          const stringDef = FRETBOARD.strings.find(str => str.string === s);
          if (stringDef) {
            // Find all possible fret positions for this note on this string
            const allFrets: number[] = [];
            stringDef.notes.forEach((n, fretIndex) => {
              if (n.replace(/\d+$/, "") === label) {
                allFrets.push(fretIndex);
              }
            });
            
            // Find the fret that gives the smallest positive relative fret
            const validFrets = allFrets
              .map(fret => ({ fret, relative: position === 0 ? fret : fret - position + 1 }))
              .filter(f => f.relative > 0)
              .sort((a, b) => a.relative - b.relative);
              
            if (validFrets.length > 0) {
              chord.push([s, validFrets[0].relative, label]);
            } else {
              // Fallback: use the highest fret position available
              const highestFret = Math.max(...allFrets);
              chord.push([s, position === 0 ? highestFret : highestFret - position + 1, label]);
            }
          } else {
            chord.push([s, "x"]);
          }
        } else {
          chord.push([s, relativeFret, label]);
        }
      }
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
      statusMessage: error instanceof Error ? error.message : 'Failed to generate chord'
    });
  }
});