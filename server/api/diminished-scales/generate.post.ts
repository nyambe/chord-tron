/**
 * API endpoint for generating diminished scales and chord voicings
 */

import { DiminishedScaleGenerator } from '~/utils/diminished-scale-generator';
import type { 
  DiminishedScaleRequest, 
  DiminishedScaleResponse,
  ScaleType 
} from '~/types/diminished-scales';

export default defineEventHandler(async (event): Promise<DiminishedScaleResponse> => {
  try {
    const body = await readBody(event) as DiminishedScaleRequest;
    
    // Validate input
    if (!body.root || !body.scaleType) {
      return {
        success: false,
        scale: {} as any,
        chords: [],
        error: 'Root note and scale type are required'
      };
    }
    
    const generator = new DiminishedScaleGenerator();
    
    // Validate root note
    if (!generator.validateNote(body.root)) {
      return {
        success: false,
        scale: {} as any,
        chords: [],
        error: `Invalid root note: ${body.root}`
      };
    }
    
    // Validate scale type
    const availableScaleTypes = generator.getAvailableScaleTypes();
    if (!availableScaleTypes.includes(body.scaleType)) {
      return {
        success: false,
        scale: {} as any,
        chords: [],
        error: `Invalid scale type: ${body.scaleType}. Available types: ${availableScaleTypes.join(', ')}`
      };
    }
    
    // Generate the scale
    const scale = generator.generateScale(body.root, body.scaleType);
    
    // Generate chord voicings if string combination is provided
    let chords: DiminishedChordVoicing[] = [];
    if (body.stringCombination) {
      chords = generator.generateAllChordVoicings(scale, body.stringCombination);
    }
    
    return {
      success: true,
      scale: scale,
      chords: chords
    };
    
  } catch (error) {
    console.error('Error generating diminished scale:', error);
    return {
      success: false,
      scale: {} as any,
      chords: [],
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
});