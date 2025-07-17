import type { 
  ChordGenerationRequest, 
  ChordGenerationResponse, 
  DiatonicChord, 
  Note, 
  ScaleContext,
  HarmonicObject,
  HarmonicObjectType 
} from '~/types/music'

/**
 * Generate diatonic chord using note//skip note construction
 * Core algorithm implementing the Chord-Tron methodology
 */
export default defineEventHandler(async (event): Promise<ChordGenerationResponse> => {
  try {
    const body = await readBody<ChordGenerationRequest>(event)
    
    // Validate input
    if (!body.scale || !Array.isArray(body.scale) || body.scale.length === 0) {
      return {
        success: false,
        chord: {} as DiatonicChord,
        error: 'Invalid scale input: scale array is required and must not be empty'
      }
    }

    if (!body.startingDegree || body.startingDegree < 1 || body.startingDegree > body.scale.length) {
      return {
        success: false,
        chord: {} as DiatonicChord,
        error: `Invalid starting degree: must be between 1 and ${body.scale.length}`
      }
    }

    // Convert to scale context
    const scaleContext: ScaleContext = {
      notes: body.scale.map(noteName => ({ name: noteName, octave: 4 })),
      startingDegree: body.startingDegree,
      chordLength: body.chordLength || 4
    }

    // Build diatonic chord using note//skip algorithm
    const chord = buildDiatonicChord(scaleContext)

    return {
      success: true,
      chord,
      error: undefined
    }

  } catch (error) {
    console.error('Chord generation error:', error)
    return {
      success: false,
      chord: {} as DiatonicChord,
      error: error instanceof Error ? error.message : 'Unknown error generating chord'
    }
  }
})

/**
 * Build diatonic chord using note//skip note construction
 * Algorithm: Take every other note from scale starting at degree
 */
function buildDiatonicChord(scaleContext: ScaleContext): DiatonicChord {
  const { notes, startingDegree, chordLength } = scaleContext
  const baseNotes: Note[] = []
  const scaleDegrees: number[] = []
  
  // Convert to 0-based index for array access
  let currentIndex = startingDegree - 1
  
  // Extract notes using note//skip pattern
  for (let i = 0; i < chordLength; i++) {
    // Add current note
    baseNotes.push({ 
      name: notes[currentIndex].name, 
      octave: notes[currentIndex].octave 
    })
    
    // Track scale degree (1-based)
    scaleDegrees.push(currentIndex + 1)
    
    // Move to next note (skip one)
    currentIndex = (currentIndex + 2) % notes.length
    
    // Handle octave wrapping - if we've wrapped around, increase octave
    if (i > 0 && currentIndex < scaleDegrees[i - 1] - 1) {
      baseNotes[baseNotes.length - 1].octave = (baseNotes[baseNotes.length - 1].octave || 4) + 1
    }
  }

  // Create base harmonic object
  const baseHarmonicObject: HarmonicObject = {
    notes: baseNotes,
    structuralPositions: [1, 2, 3, 4].slice(0, chordLength),
    scaleDegrees,
    type: 'base',
    inversion: 0,
    bassNote: baseNotes[0]
  }

  // Generate derived objects
  const derivedObjects = {
    shells: extractShells(baseHarmonicObject),
    triads: extractTriads(baseHarmonicObject),
    dyads: extractDyads(baseHarmonicObject)
  }

  return {
    baseNotes,
    scaleDegrees,
    startingDegree,
    scaleContext,
    derivedObjects
  }
}

/**
 * Extract shell voicings from base chord
 * Shell = positions [1,3,4] or [1,2,4] from base chord
 */
function extractShells(baseObject: HarmonicObject): HarmonicObject[] {
  const shells: HarmonicObject[] = []
  
  if (baseObject.notes.length >= 4) {
    // Standard shell: positions 1, 3, 4
    const standardShell = createHarmonicObject(
      baseObject,
      [1, 3, 4],
      'shell'
    )
    shells.push(standardShell)
    
    // Alternate shell: positions 1, 2, 4
    const alternateShell = createHarmonicObject(
      baseObject,
      [1, 2, 4],
      'shell'
    )
    shells.push(alternateShell)
  }
  
  return shells
}

/**
 * Extract triad voicings from base chord
 * Triad = first three notes of base chord
 */
function extractTriads(baseObject: HarmonicObject): HarmonicObject[] {
  const triads: HarmonicObject[] = []
  
  if (baseObject.notes.length >= 3) {
    const triad = createHarmonicObject(
      baseObject,
      [1, 2, 3],
      'triad'
    )
    triads.push(triad)
  }
  
  return triads
}

/**
 * Extract dyad voicings from base chord
 * Various 2-note combinations from base chord
 */
function extractDyads(baseObject: HarmonicObject): HarmonicObject[] {
  const dyads: HarmonicObject[] = []
  
  if (baseObject.notes.length >= 2) {
    // Root + 2nd (thirds)
    const rootSecond = createHarmonicObject(
      baseObject,
      [1, 2],
      'dyad'
    )
    dyads.push(rootSecond)
    
    // Root + 3rd if available
    if (baseObject.notes.length >= 3) {
      const rootThird = createHarmonicObject(
        baseObject,
        [1, 3],
        'dyad'
      )
      dyads.push(rootThird)
    }
    
    // Root + 4th if available
    if (baseObject.notes.length >= 4) {
      const rootFourth = createHarmonicObject(
        baseObject,
        [1, 4],
        'dyad'
      )
      dyads.push(rootFourth)
    }
  }
  
  return dyads
}

/**
 * Create harmonic object from base chord positions
 */
function createHarmonicObject(
  baseObject: HarmonicObject,
  positions: number[],
  type: HarmonicObjectType
): HarmonicObject {
  const selectedNotes: Note[] = []
  const selectedScaleDegrees: number[] = []
  
  positions.forEach(pos => {
    const index = pos - 1 // Convert to 0-based
    if (index < baseObject.notes.length) {
      selectedNotes.push(baseObject.notes[index])
      selectedScaleDegrees.push(baseObject.scaleDegrees[index])
    }
  })
  
  return {
    notes: selectedNotes,
    structuralPositions: positions,
    scaleDegrees: selectedScaleDegrees,
    type,
    inversion: 0,
    bassNote: selectedNotes[0]
  }
}