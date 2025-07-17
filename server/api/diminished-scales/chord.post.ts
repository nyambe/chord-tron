/**
 * API endpoint for generating specific chord voicing from a scale degree
 */

import { DiminishedScaleGenerator } from '~/utils/diminished-scale-generator';
import type { 
  ChordSelectionRequest, 
  ChordSelectionResponse 
} from '~/types/diminished-scales';

export default defineEventHandler(async (event): Promise<ChordSelectionResponse> => {
  try {
    const body = await readBody(event) as ChordSelectionRequest;
    
    // Validate input
    if (!body.scale || !body.scaleDegree || !body.stringCombination) {
      return {
        success: false,
        chord: {} as any,
        error: 'Scale, scale degree, and string combination are required'
      };
    }
    
    // Validate scale degree
    if (body.scaleDegree < 1 || body.scaleDegree > 8) {
      return {
        success: false,
        chord: {} as any,
        error: 'Scale degree must be between 1 and 8'
      };
    }
    
    const generator = new DiminishedScaleGenerator();
    
    // Generate chord from the specified scale degree
    const chord = generator.generateChordFromScaleDegree(body.scale, body.scaleDegree);
    
    // Generate guitar voicing
    const voicing = generator.generateBasicGuitarVoicing(
      chord, 
      body.stringCombination, 
      body.scaleDegree
    );
    
    return {
      success: true,
      chord: voicing
    };
    
  } catch (error) {
    console.error('Error generating chord voicing:', error);
    return {
      success: false,
      chord: {} as any,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
});