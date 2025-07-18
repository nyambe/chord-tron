/**
 * DiminishedScaleElevator - Implements the 6-level elevator system
 * Based on the technical specification for progressive harmonic complexity
 */

import { DiminishedScaleGenerator } from './diminished-scale-generator';
import type { 
  ElevatorLevel, 
  ElevatorResult, 
  ScaleType 
} from '~/types/diminished-scales';

import { INTERVAL_NAMES } from '~/types/diminished-scales';

export class DiminishedScaleElevator {
  private scaleGenerator: DiminishedScaleGenerator;

  constructor(scaleGenerator: DiminishedScaleGenerator) {
    this.scaleGenerator = scaleGenerator;
  }

  /**
   * Generate the complete elevator system for a given scale
   */
  generateElevatorSystem(root: string, scaleType: ScaleType): ElevatorResult {
    const scale = this.scaleGenerator.generateScale(root, scaleType);
    const scaleIntervals = scale.intervals;
    const scaleNotes = scale.notes;
    
    return {
      scaleName: scale.scaleName,
      rootNote: root,
      scaleNotes: scaleNotes,
      scaleIntervals: scaleIntervals,
      scaleIntervalNames: scale.intervalNames,
      levels: [
        this.generateLevel0(scaleNotes, scaleIntervals),
        this.generateLevel1(scaleNotes, scaleIntervals),
        this.generateLevel2(scaleNotes, scaleIntervals),
        this.generateLevel3(scaleNotes, scaleIntervals),
        this.generateLevel4(scaleNotes, scaleIntervals),
        this.generateLevel5(scaleNotes, scaleIntervals)
      ]
    };
  }

  /**
   * Level 0: Single Note
   */
  private generateLevel0(scaleNotes: string[], scaleIntervals: number[]): ElevatorLevel {
    const notes: string[] = [];
    const intervals: number[][] = [];
    const intervalNames: string[][] = [];
    
    scaleNotes.forEach((note, i) => {
      notes.push(note);
      intervals.push([i]);
      intervalNames.push([INTERVAL_NAMES[scaleIntervals[i]]]);
    });
    
    return {
      levelNumber: 0,
      levelName: "Single Note",
      pattern: "Individual scale degrees",
      notes: notes,
      intervals: intervals,
      intervalNames: intervalNames,
      description: "The scale notes themselves"
    };
  }

  /**
   * Level 1: Thirds (Going Down)
   */
  private generateLevel1(scaleNotes: string[], scaleIntervals: number[]): ElevatorLevel {
    const notes: string[] = [];
    const intervals: number[][] = [];
    const intervalNames: string[][] = [];
    
    scaleNotes.forEach((note, i) => {
      const thirdBelowDegree = this.getScaleDegreeBelow(i, 2);
      const thirdBelowNote = scaleNotes[thirdBelowDegree];
      
      notes.push(`${thirdBelowNote}-${note}`);
      intervals.push([thirdBelowDegree, i]);
      intervalNames.push([
        INTERVAL_NAMES[scaleIntervals[thirdBelowDegree]], 
        INTERVAL_NAMES[scaleIntervals[i]]
      ]);
    });
    
    return {
      levelNumber: 1,
      levelName: "Thirds (Going Down)",
      pattern: "Scale note + third below",
      notes: notes,
      intervals: intervals,
      intervalNames: intervalNames,
      description: "Note-skip note system - third below each scale note"
    };
  }

  /**
   * Level 2: Triads
   */
  private generateLevel2(scaleNotes: string[], scaleIntervals: number[]): ElevatorLevel {
    const notes: string[] = [];
    const intervals: number[][] = [];
    const intervalNames: string[][] = [];
    
    scaleNotes.forEach((note, i) => {
      const thirdBelow1 = this.getScaleDegreeBelow(i, 2);
      const thirdBelow2 = this.getScaleDegreeBelow(i, 4);
      
      const note1 = scaleNotes[thirdBelow2];
      const note2 = scaleNotes[thirdBelow1];
      const note3 = scaleNotes[i];
      
      notes.push(`${note1}-${note2}-${note3}`);
      intervals.push([thirdBelow2, thirdBelow1, i]);
      intervalNames.push([
        INTERVAL_NAMES[scaleIntervals[thirdBelow2]], 
        INTERVAL_NAMES[scaleIntervals[thirdBelow1]], 
        INTERVAL_NAMES[scaleIntervals[i]]
      ]);
    });
    
    return {
      levelNumber: 2,
      levelName: "Triads",
      pattern: "Scale note + third below + third below that",
      notes: notes,
      intervals: intervals,
      intervalNames: intervalNames,
      description: "Third of the third going down"
    };
  }

  /**
   * Level 3: Shell Chords (1-3-4)
   */
  private generateLevel3(scaleNotes: string[], scaleIntervals: number[]): ElevatorLevel {
    const notes: string[] = [];
    const intervals: number[][] = [];
    const intervalNames: string[][] = [];
    
    scaleNotes.forEach((note, i) => {
      // Shell chord: 1-3-4 of chord with scale note as highest
      const thirdBelow = this.getScaleDegreeBelow(i, 2);
      const fourthBelow = this.getScaleDegreeBelow(i, 6);
      
      const note1 = scaleNotes[fourthBelow];  // Root
      const note2 = scaleNotes[thirdBelow];   // Third
      const note3 = scaleNotes[i];            // Fourth/Top
      
      notes.push(`${note1}-${note2}-${note3}`);
      intervals.push([fourthBelow, thirdBelow, i]);
      intervalNames.push([
        INTERVAL_NAMES[scaleIntervals[fourthBelow]], 
        INTERVAL_NAMES[scaleIntervals[thirdBelow]], 
        INTERVAL_NAMES[scaleIntervals[i]]
      ]);
    });
    
    return {
      levelNumber: 3,
      levelName: "Shell Chords",
      pattern: "1-3-4 of chord with scale note as highest",
      notes: notes,
      intervals: intervals,
      intervalNames: intervalNames,
      description: "Shell chord voicing with scale note as top voice"
    };
  }

  /**
   * Level 4: Octave (Triad + Bass)
   */
  private generateLevel4(scaleNotes: string[], scaleIntervals: number[]): ElevatorLevel {
    const notes: string[] = [];
    const intervals: number[][] = [];
    const intervalNames: string[][] = [];
    
    scaleNotes.forEach((note, i) => {
      const thirdBelow1 = this.getScaleDegreeBelow(i, 2);
      const thirdBelow2 = this.getScaleDegreeBelow(i, 6);
      
      const note1 = scaleNotes[i];            // Octave lower (bass)
      const note2 = scaleNotes[thirdBelow2];  // Fifth of triad
      const note3 = scaleNotes[thirdBelow1];  // Third of triad
      const note4 = scaleNotes[i];            // Top note
      
      notes.push(`${note1}(low)-${note2}-${note3}-${note4}`);
      intervals.push([i, thirdBelow2, thirdBelow1, i]);
      intervalNames.push([
        INTERVAL_NAMES[scaleIntervals[i]] + '(low)', 
        INTERVAL_NAMES[scaleIntervals[thirdBelow2]], 
        INTERVAL_NAMES[scaleIntervals[thirdBelow1]], 
        INTERVAL_NAMES[scaleIntervals[i]]
      ]);
    });
    
    return {
      levelNumber: 4,
      levelName: "Octave",
      pattern: "Triad with scale note doubled an octave lower",
      notes: notes,
      intervals: intervals,
      intervalNames: intervalNames,
      description: "Level 2 triad with scale note added in bass"
    };
  }

  /**
   * Level 5: Drop 2
   */
  private generateLevel5(scaleNotes: string[], scaleIntervals: number[]): ElevatorLevel {
    const notes: string[] = [];
    const intervals: number[][] = [];
    const intervalNames: string[][] = [];
    
    scaleNotes.forEach((note, i) => {
      // Drop 2: Take shell chord and drop second voice an octave
      const thirdBelow = this.getScaleDegreeBelow(i, 2);
      const fourthBelow = this.getScaleDegreeBelow(i, 6);
      const sixthBelow = this.getScaleDegreeBelow(i, 2);
      const fifthBelow = this.getScaleDegreeBelow(i, 4);
      
      const note1 = scaleNotes[thirdBelow];  // Root
      const note2 = scaleNotes[fourthBelow];   // Third (dropped octave)
      const note3 = scaleNotes[fifthBelow];            // Top note
      const note4 = scaleNotes[i];   // Third (original position)

      notes.push(`${note1}-${note2}-${note3}-${note4}`);
      intervals.push([thirdBelow, fourthBelow, fifthBelow, i]);
      intervalNames.push([
        INTERVAL_NAMES[scaleIntervals[thirdBelow]], 
        INTERVAL_NAMES[scaleIntervals[fourthBelow]], 
        INTERVAL_NAMES[scaleIntervals[fifthBelow]], 
        INTERVAL_NAMES[scaleIntervals[i]]
      ]);
    });
    
    return {
      levelNumber: 5,
      levelName: "Drop 2",
      pattern: "Drop 2 voicing with scale note as highest",
      notes: notes,
      intervals: intervals,
      intervalNames: intervalNames,
      description: "Four-note chord with second-highest note dropped octave"
    };
  }

  /**
   * Helper function to get scale degree below current position
   * Uses modulo 8 arithmetic since diminished scales have 8 notes
   */
  private getScaleDegreeBelow(currentDegree: number, steps: number): number {
    return (currentDegree - steps + 8) % 8;
  }

  /**
   * Get a specific level for a scale
   */
  getLevel(root: string, scaleType: ScaleType, levelNumber: number): ElevatorLevel {
    const elevatorResult = this.generateElevatorSystem(root, scaleType);
    return elevatorResult.levels[levelNumber];
  }

  /**
   * Get available level numbers
   */
  getAvailableLevels(): number[] {
    return [0, 1, 2, 3, 4, 5];
  }
}