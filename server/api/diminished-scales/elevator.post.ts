/**
 * API endpoint for generating elevator system levels
 */

import { DiminishedScaleGenerator } from '~/utils/diminished-scale-generator';
import { DiminishedScaleElevator } from '~/utils/diminished-scale-elevator';
import type { 
  ElevatorRequest, 
  ElevatorResponse 
} from '~/types/diminished-scales';

export default defineEventHandler(async (event): Promise<ElevatorResponse> => {
  try {
    const body = await readBody(event) as ElevatorRequest;
    
    // Validate input
    if (!body.root || !body.scaleType) {
      return {
        success: false,
        elevator: {} as any,
        error: 'Root note and scale type are required'
      };
    }
    
    const generator = new DiminishedScaleGenerator();
    const elevator = new DiminishedScaleElevator(generator);
    
    // Validate root note
    if (!generator.validateNote(body.root)) {
      return {
        success: false,
        elevator: {} as any,
        error: `Invalid root note: ${body.root}`
      };
    }
    
    // Validate scale type
    const availableScaleTypes = generator.getAvailableScaleTypes();
    if (!availableScaleTypes.includes(body.scaleType)) {
      return {
        success: false,
        elevator: {} as any,
        error: `Invalid scale type: ${body.scaleType}. Available types: ${availableScaleTypes.join(', ')}`
      };
    }
    
    // Generate the elevator system
    const elevatorResult = elevator.generateElevatorSystem(body.root, body.scaleType);
    
    return {
      success: true,
      elevator: elevatorResult
    };
    
  } catch (error) {
    console.error('Error generating elevator system:', error);
    return {
      success: false,
      elevator: {} as any,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
});