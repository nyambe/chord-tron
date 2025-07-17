import type { 
  ElevatorVoicingRequest, 
  ElevatorVoicingResponse, 
  GuitarVoicing,
  DiatonicChord,
  HarmonicObject,
  Note,
  FretPosition,
  VoicingLevel
} from '~/types/music'
import { ELEVATOR_LEVELS } from '~/types/music'

/**
 * Generate guitar voicings for elevator study system levels
 * Implements all 9 levels (0-8) with different complexity patterns
 */
export default defineEventHandler(async (event): Promise<ElevatorVoicingResponse> => {
  try {
    const body = await readBody<ElevatorVoicingRequest>(event)
    
    // Validate input
    if (!body.chord || !body.chord.baseNotes) {
      return {
        success: false,
        voicings: [],
        error: 'Invalid chord input: chord object with baseNotes is required'
      }
    }

    if (body.level < 0 || body.level > 8) {
      return {
        success: false,
        voicings: [],
        error: 'Invalid level: must be between 0 and 8'
      }
    }

    // Generate voicings for the specified level
    const voicings = generateElevatorVoicings(body.chord, body.level, body.targetString, body.voicingMode)

    return {
      success: true,
      voicings,
      error: undefined
    }

  } catch (error) {
    console.error('Elevator voicing error:', error)
    return {
      success: false,
      voicings: [],
      error: error instanceof Error ? error.message : 'Unknown error generating voicings'
    }
  }
})

/**
 * Generate voicings for specific elevator level
 */
function generateElevatorVoicings(
  chord: DiatonicChord,
  level: number,
  targetString?: number,
  voicingMode: 'high' | 'low' = 'high'
): GuitarVoicing[] {
  const levelInfo = ELEVATOR_LEVELS[level]
  const voicings: GuitarVoicing[] = []

  switch (level) {
    case 0:
      // Level 0: Single Note
      voicings.push(...generateSingleNoteVoicings(chord, levelInfo, targetString, voicingMode))
      break
    case 1:
      // Level 1: Thirds (dyads)
      voicings.push(...generateThirdsVoicings(chord, levelInfo, targetString, voicingMode))
      break
    case 2:
      // Level 2: Triads
      voicings.push(...generateTriadVoicings(chord, levelInfo, targetString, voicingMode))
      break
    case 3:
      // Level 3: Shells
      voicings.push(...generateShellVoicings(chord, levelInfo, targetString, voicingMode))
      break
    case 4:
      // Level 4: Octaves
      voicings.push(...generateOctaveVoicings(chord, levelInfo, targetString, voicingMode))
      break
    case 5:
      // Level 5: Drop 2
      voicings.push(...generateDrop2Voicings(chord, levelInfo, targetString, voicingMode))
      break
    case 6:
      // Level 6: Drop 3
      voicings.push(...generateDrop3Voicings(chord, levelInfo, targetString, voicingMode))
      break
    case 7:
      // Level 7: Drop 2 & 4
      voicings.push(...generateDrop2And4Voicings(chord, levelInfo, targetString, voicingMode))
      break
    case 8:
      // Level 8: Double Octaves
      voicings.push(...generateDoubleOctaveVoicings(chord, levelInfo, targetString, voicingMode))
      break
    default:
      throw new Error(`Invalid level: ${level}`)
  }

  return voicings
}

/**
 * Level 0: Single Note voicings
 */
function generateSingleNoteVoicings(
  chord: DiatonicChord,
  levelInfo: VoicingLevel,
  targetString?: number,
  voicingMode: 'high' | 'low' = 'high'
): GuitarVoicing[] {
  const voicings: GuitarVoicing[] = []
  
  // Generate single note voicing for each note in the base chord
  chord.baseNotes.forEach((note, index) => {
    const harmonicObject: HarmonicObject = {
      notes: [note],
      structuralPositions: [index + 1],
      scaleDegrees: [chord.scaleDegrees[index]],
      type: 'base',
      inversion: 0,
      bassNote: note
    }

    const fretPositions = generateFretPositions(harmonicObject, targetString, voicingMode)
    
    voicings.push({
      harmonicObject,
      level: levelInfo,
      fretPositions,
      targetString,
      voicingMode
    })
  })

  return voicings
}

/**
 * Level 1: Thirds voicings (dyads)
 */
function generateThirdsVoicings(
  chord: DiatonicChord,
  levelInfo: VoicingLevel,
  targetString?: number,
  voicingMode: 'high' | 'low' = 'high'
): GuitarVoicing[] {
  const voicings: GuitarVoicing[] = []
  
  // Use the dyads from derived objects
  chord.derivedObjects.dyads.forEach(dyad => {
    const fretPositions = generateFretPositions(dyad, targetString, voicingMode)
    
    voicings.push({
      harmonicObject: dyad,
      level: levelInfo,
      fretPositions,
      targetString,
      voicingMode
    })
  })

  return voicings
}

/**
 * Level 2: Triad voicings
 */
function generateTriadVoicings(
  chord: DiatonicChord,
  levelInfo: VoicingLevel,
  targetString?: number,
  voicingMode: 'high' | 'low' = 'high'
): GuitarVoicing[] {
  const voicings: GuitarVoicing[] = []
  
  // Use the triads from derived objects
  chord.derivedObjects.triads.forEach(triad => {
    const fretPositions = generateFretPositions(triad, targetString, voicingMode)
    
    voicings.push({
      harmonicObject: triad,
      level: levelInfo,
      fretPositions,
      targetString,
      voicingMode
    })
  })

  return voicings
}

/**
 * Level 3: Shell voicings
 */
function generateShellVoicings(
  chord: DiatonicChord,
  levelInfo: VoicingLevel,
  targetString?: number,
  voicingMode: 'high' | 'low' = 'high'
): GuitarVoicing[] {
  const voicings: GuitarVoicing[] = []
  
  // Use the shells from derived objects
  chord.derivedObjects.shells.forEach(shell => {
    const fretPositions = generateFretPositions(shell, targetString, voicingMode)
    
    voicings.push({
      harmonicObject: shell,
      level: levelInfo,
      fretPositions,
      targetString,
      voicingMode
    })
  })

  return voicings
}

/**
 * Level 4: Octave voicings
 */
function generateOctaveVoicings(
  chord: DiatonicChord,
  levelInfo: VoicingLevel,
  targetString?: number,
  voicingMode: 'high' | 'low' = 'high'
): GuitarVoicing[] {
  const voicings: GuitarVoicing[] = []
  
  // Create octave voicings for each note in base chord
  chord.baseNotes.forEach((note, index) => {
    const octaveNote: Note = {
      name: note.name,
      octave: (note.octave || 4) + 1
    }
    
    const harmonicObject: HarmonicObject = {
      notes: [note, octaveNote],
      structuralPositions: [index + 1, index + 1], // Same structural position
      scaleDegrees: [chord.scaleDegrees[index], chord.scaleDegrees[index]],
      type: 'base',
      inversion: 0,
      bassNote: note
    }

    const fretPositions = generateFretPositions(harmonicObject, targetString, voicingMode)
    
    voicings.push({
      harmonicObject,
      level: levelInfo,
      fretPositions,
      targetString,
      voicingMode
    })
  })

  return voicings
}

/**
 * Level 5: Drop 2 voicings
 */
function generateDrop2Voicings(
  chord: DiatonicChord,
  levelInfo: VoicingLevel,
  targetString?: number,
  voicingMode: 'high' | 'low' = 'high'
): GuitarVoicing[] {
  const voicings: GuitarVoicing[] = []
  
  if (chord.baseNotes.length >= 4) {
    // Drop the 2nd note (index 1) down an octave
    const reorderedNotes = [
      chord.baseNotes[0], // Root
      { ...chord.baseNotes[1], octave: (chord.baseNotes[1].octave || 4) - 1 }, // 2nd note dropped
      chord.baseNotes[2], // 3rd note
      chord.baseNotes[3]  // 4th note
    ]
    
    const harmonicObject: HarmonicObject = {
      notes: reorderedNotes,
      structuralPositions: [1, 2, 3, 4],
      scaleDegrees: chord.scaleDegrees,
      type: 'base',
      inversion: 0,
      bassNote: reorderedNotes[1] // Bass note is now the dropped note
    }

    const fretPositions = generateFretPositions(harmonicObject, targetString, voicingMode)
    
    voicings.push({
      harmonicObject,
      level: levelInfo,
      fretPositions,
      targetString,
      voicingMode
    })
  }

  return voicings
}

/**
 * Level 6: Drop 3 voicings
 */
function generateDrop3Voicings(
  chord: DiatonicChord,
  levelInfo: VoicingLevel,
  targetString?: number,
  voicingMode: 'high' | 'low' = 'high'
): GuitarVoicing[] {
  const voicings: GuitarVoicing[] = []
  
  if (chord.baseNotes.length >= 4) {
    // Drop the 3rd note (index 2) down an octave
    const reorderedNotes = [
      chord.baseNotes[0], // Root
      chord.baseNotes[1], // 2nd note
      { ...chord.baseNotes[2], octave: (chord.baseNotes[2].octave || 4) - 1 }, // 3rd note dropped
      chord.baseNotes[3]  // 4th note
    ]
    
    const harmonicObject: HarmonicObject = {
      notes: reorderedNotes,
      structuralPositions: [1, 2, 3, 4],
      scaleDegrees: chord.scaleDegrees,
      type: 'base',
      inversion: 0,
      bassNote: reorderedNotes[2] // Bass note is now the dropped note
    }

    const fretPositions = generateFretPositions(harmonicObject, targetString, voicingMode)
    
    voicings.push({
      harmonicObject,
      level: levelInfo,
      fretPositions,
      targetString,
      voicingMode
    })
  }

  return voicings
}

/**
 * Level 7: Drop 2 & 4 voicings
 */
function generateDrop2And4Voicings(
  chord: DiatonicChord,
  levelInfo: VoicingLevel,
  targetString?: number,
  voicingMode: 'high' | 'low' = 'high'
): GuitarVoicing[] {
  const voicings: GuitarVoicing[] = []
  
  if (chord.baseNotes.length >= 4) {
    // Drop both 2nd and 4th notes down an octave
    const reorderedNotes = [
      chord.baseNotes[0], // Root
      { ...chord.baseNotes[1], octave: (chord.baseNotes[1].octave || 4) - 1 }, // 2nd note dropped
      chord.baseNotes[2], // 3rd note
      { ...chord.baseNotes[3], octave: (chord.baseNotes[3].octave || 4) - 1 }  // 4th note dropped
    ]
    
    const harmonicObject: HarmonicObject = {
      notes: reorderedNotes,
      structuralPositions: [1, 2, 3, 4],
      scaleDegrees: chord.scaleDegrees,
      type: 'base',
      inversion: 0,
      bassNote: reorderedNotes[1] // Bass note is the lower of the two dropped notes
    }

    const fretPositions = generateFretPositions(harmonicObject, targetString, voicingMode)
    
    voicings.push({
      harmonicObject,
      level: levelInfo,
      fretPositions,
      targetString,
      voicingMode
    })
  }

  return voicings
}

/**
 * Level 8: Double Octave voicings
 */
function generateDoubleOctaveVoicings(
  chord: DiatonicChord,
  levelInfo: VoicingLevel,
  targetString?: number,
  voicingMode: 'high' | 'low' = 'high'
): GuitarVoicing[] {
  const voicings: GuitarVoicing[] = []
  
  if (chord.baseNotes.length >= 2) {
    // Take first two notes and double them at octave
    const doubledNotes = [
      chord.baseNotes[0],
      chord.baseNotes[1],
      { ...chord.baseNotes[0], octave: (chord.baseNotes[0].octave || 4) + 1 },
      { ...chord.baseNotes[1], octave: (chord.baseNotes[1].octave || 4) + 1 }
    ]
    
    const harmonicObject: HarmonicObject = {
      notes: doubledNotes,
      structuralPositions: [1, 2, 1, 2],
      scaleDegrees: [chord.scaleDegrees[0], chord.scaleDegrees[1], chord.scaleDegrees[0], chord.scaleDegrees[1]],
      type: 'base',
      inversion: 0,
      bassNote: doubledNotes[0]
    }

    const fretPositions = generateFretPositions(harmonicObject, targetString, voicingMode)
    
    voicings.push({
      harmonicObject,
      level: levelInfo,
      fretPositions,
      targetString,
      voicingMode
    })
  }

  return voicings
}

/**
 * Generate fret positions for a harmonic object
 * This is a simplified implementation - in practice, would need complex fretboard mapping
 */
function generateFretPositions(
  harmonicObject: HarmonicObject,
  targetString?: number,
  voicingMode: 'high' | 'low' = 'high'
): FretPosition[] {
  const positions: FretPosition[] = []
  
  // Simple note to fret mapping for demonstration
  // In practice, this would involve complex fretboard position calculation
  const noteToFret: Record<string, number> = {
    'C': 0, 'Db': 1, 'D': 2, 'Eb': 3, 'E': 4, 'F': 5,
    'Gb': 6, 'G': 7, 'Ab': 8, 'A': 9, 'Bb': 10, 'B': 11
  }
  
  harmonicObject.notes.forEach((note, index) => {
    const fret = noteToFret[note.name] || 0
    const string = targetString || (6 - index) // Default string assignment
    
    positions.push({
      string: Math.max(1, Math.min(6, string)), // Ensure valid string range
      fret,
      note,
      scaleDegree: harmonicObject.scaleDegrees[index],
      structuralPosition: harmonicObject.structuralPositions[index]
    })
  })
  
  return positions
}