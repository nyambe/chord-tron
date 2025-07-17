import type { ScaleProcessingRequest, ScaleProcessingResponse, Note, ScaleContext } from '~/types/music'

/**
 * Process and validate a scale for chord construction
 * Converts string array to Note objects and creates ScaleContext
 */
export default defineEventHandler(async (event): Promise<ScaleProcessingResponse> => {
  try {
    const body = await readBody<ScaleProcessingRequest>(event)
    
    // Validate input
    if (!body.notes || !Array.isArray(body.notes) || body.notes.length === 0) {
      return {
        success: false,
        scaleContext: {} as ScaleContext,
        error: 'Invalid scale input: notes array is required and must not be empty'
      }
    }

    // Validate note names
    const validNoteNames = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
    const invalidNotes = body.notes.filter(note => !validNoteNames.includes(note))
    
    if (invalidNotes.length > 0) {
      return {
        success: false,
        scaleContext: {} as ScaleContext,
        error: `Invalid note names: ${invalidNotes.join(', ')}. Valid notes: ${validNoteNames.join(', ')}`
      }
    }

    // Convert string notes to Note objects
    const notes: Note[] = body.notes.map(noteName => ({
      name: noteName,
      octave: 4 // Default octave
    }))

    // Create scale context
    const scaleContext: ScaleContext = {
      notes,
      startingDegree: 1, // Default starting degree
      chordLength: 4, // Default chord length
      name: body.scaleName || 'Custom Scale'
    }

    // Validate scale has reasonable length
    if (notes.length < 3) {
      return {
        success: false,
        scaleContext,
        error: 'Scale must contain at least 3 notes'
      }
    }

    if (notes.length > 12) {
      return {
        success: false,
        scaleContext,
        error: 'Scale cannot contain more than 12 notes'
      }
    }

    return {
      success: true,
      scaleContext,
      error: undefined
    }

  } catch (error) {
    console.error('Scale processing error:', error)
    return {
      success: false,
      scaleContext: {} as ScaleContext,
      error: error instanceof Error ? error.message : 'Unknown error processing scale'
    }
  }
})