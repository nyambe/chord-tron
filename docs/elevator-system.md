# Diminished Scale Elevator System - Technical Specification

## Overview

The Elevator System creates 6 levels of harmonic complexity for each note in a diminished scale. Each level builds upon the previous one, creating progressively more complex harmonic structures while maintaining the scale's integrity.

## Core Principles

1. **Scale Context**: All calculations happen within the specific diminished scale
2. **Descending Thirds**: Movement is primarily downward through scale degrees
3. **Note-Skip Pattern**: "note-skip note" system for finding thirds within the scale
4. **Scale-Relative Intervals**: All intervals are calculated relative to the scale, not chromatic intervals

## Level Definitions

### Level 0: Single Note
**Description**: The scale notes themselves  
**Pattern**: Individual scale degrees  
**Example (C Major 6 Diminished)**: C, D, E, F, G, Ab, A, B

### Level 1: Thirds (Going Down)
**Description**: Note-skip note system - find the third below each scale note within the scale  
**Pattern**: Scale note + third below (within scale)  
**Interval Calculation**: For each scale note, find the note 2 scale degrees below

### Level 2: Triads
**Description**: Third of the third going down  
**Pattern**: Scale note + third below + third below that  
**Interval Calculation**: Level 1 + another third below (2 more scale degrees down)

### Level 3: Shell Chords
**Description**: 1-3-4 of the chord whose highest note is our scale note  
**Pattern**: Scale note + major/minor third below + fourth below the third  
**Interval Calculation**: Root + 3rd + 4th (specific to chord type)

### Level 4: Octave
**Description**: Triad with scale note doubled an octave lower  
**Pattern**: Level 2 triad + scale note one octave lower  
**Interval Calculation**: Level 2 + root note (-12 semitones)

### Level 5: Drop 2
**Description**: Drop 2 voicing with scale note as highest note  
**Pattern**: Four-note chord with second-highest note dropped an octave  
**Interval Calculation**: Shell chord with second voice dropped octave

## Interval Calculation System

### Scale Degree Mapping
```typescript
// For any diminished scale with 8 notes [0,1,2,3,4,5,6,7]
function getScaleDegreeBelow(currentDegree: number, steps: number): number {
  return (currentDegree - steps + 8) % 8;
}

function getThirdBelow(scaleDegree: number): number {
  return getScaleDegreeBelow(scaleDegree, 2); // 2 scale degrees down
}
```

### Semitone Interval Calculations
```typescript
function calculateSemitoneInterval(
  scaleIntervals: number[], 
  fromDegree: number, 
  toDegree: number
): number {
  const fromSemitone = scaleIntervals[fromDegree];
  const toSemitone = scaleIntervals[toDegree];
  
  // Calculate interval going down
  let interval = fromSemitone - toSemitone;
  if (interval <= 0) interval += 12;
  
  return interval;
}
```

## Complete Elevator System Implementation

### Data Structures
```typescript
interface ElevatorLevel {
  levelNumber: number;
  levelName: string;
  pattern: string;
  notes: string[];
  intervals: number[][];
  description: string;
}

interface ElevatorResult {
  scaleName: string;
  rootNote: string;
  scaleNotes: string[];
  levels: ElevatorLevel[];
}
```

### Core Algorithm
```typescript
class DiminishedScaleElevator {
  constructor(private scaleGenerator: DiminishedScaleGenerator) {}

  generateElevatorSystem(root: string, scaleType: string): ElevatorResult {
    const scale = this.scaleGenerator.generateScale(root, scaleType);
    const scaleIntervals = scale.intervals;
    const scaleNotes = scale.notes;
    
    return {
      scaleName: scale.scaleName,
      rootNote: root,
      scaleNotes: scaleNotes,
      levels: [
        this.generateLevel0(scaleNotes),
        this.generateLevel1(scaleNotes, scaleIntervals),
        this.generateLevel2(scaleNotes, scaleIntervals),
        this.generateLevel3(scaleNotes, scaleIntervals),
        this.generateLevel4(scaleNotes, scaleIntervals),
        this.generateLevel5(scaleNotes, scaleIntervals)
      ]
    };
  }

  private generateLevel0(scaleNotes: string[]): ElevatorLevel {
    return {
      levelNumber: 0,
      levelName: "Single Note",
      pattern: "Individual scale degrees",
      notes: scaleNotes.map(note => [note]).flat(),
      intervals: scaleNotes.map((_, i) => [i]),
      description: "The scale notes themselves"
    };
  }

  private generateLevel1(scaleNotes: string[], scaleIntervals: number[]): ElevatorLevel {
    const notes: string[] = [];
    const intervals: number[][] = [];
    
    scaleNotes.forEach((note, i) => {
      const thirdBelowDegree = this.getScaleDegreeBelow(i, 2);
      const thirdBelowNote = scaleNotes[thirdBelowDegree];
      
      notes.push(`${thirdBelowNote}-${note}`);
      intervals.push([thirdBelowDegree, i]);
    });
    
    return {
      levelNumber: 1,
      levelName: "Thirds (Going Down)",
      pattern: "Scale note + third below",
      notes: notes,
      intervals: intervals,
      description: "Note-skip note system - third below each scale note"
    };
  }

  private generateLevel2(scaleNotes: string[], scaleIntervals: number[]): ElevatorLevel {
    const notes: string[] = [];
    const intervals: number[][] = [];
    
    scaleNotes.forEach((note, i) => {
      const thirdBelow1 = this.getScaleDegreeBelow(i, 2);
      const thirdBelow2 = this.getScaleDegreeBelow(i, 4);
      
      const note1 = scaleNotes[thirdBelow2];
      const note2 = scaleNotes[thirdBelow1];
      const note3 = scaleNotes[i];
      
      notes.push(`${note1}-${note2}-${note3}`);
      intervals.push([thirdBelow2, thirdBelow1, i]);
    });
    
    return {
      levelNumber: 2,
      levelName: "Triads",
      pattern: "Scale note + third below + third below that",
      notes: notes,
      intervals: intervals,
      description: "Third of the third going down"
    };
  }

  private generateLevel3(scaleNotes: string[], scaleIntervals: number[]): ElevatorLevel {
    const notes: string[] = [];
    const intervals: number[][] = [];
    
    scaleNotes.forEach((note, i) => {
      // Shell chord: 1-3-4 of chord with scale note as highest
      const thirdBelow = this.getScaleDegreeBelow(i, 2);
      const fourthBelow = this.getScaleDegreeBelow(i, 3);
      
      const note1 = scaleNotes[fourthBelow];  // Root
      const note2 = scaleNotes[thirdBelow];   // Third
      const note3 = scaleNotes[i];            // Fourth/Top
      
      notes.push(`${note1}-${note2}-${note3}`);
      intervals.push([fourthBelow, thirdBelow, i]);
    });
    
    return {
      levelNumber: 3,
      levelName: "Shell Chords",
      pattern: "1-3-4 of chord with scale note as highest",
      notes: notes,
      intervals: intervals,
      description: "Shell chord voicing with scale note as top voice"
    };
  }

  private generateLevel4(scaleNotes: string[], scaleIntervals: number[]): ElevatorLevel {
    const notes: string[] = [];
    const intervals: number[][] = [];
    
    scaleNotes.forEach((note, i) => {
      const thirdBelow1 = this.getScaleDegreeBelow(i, 2);
      const thirdBelow2 = this.getScaleDegreeBelow(i, 4);
      
      const note1 = scaleNotes[i];            // Octave lower (bass)
      const note2 = scaleNotes[thirdBelow2];  // Fifth of triad
      const note3 = scaleNotes[thirdBelow1];  // Third of triad
      const note4 = scaleNotes[i];            // Top note
      
      notes.push(`${note1}(low)-${note2}-${note3}-${note4}`);
      intervals.push([i, thirdBelow2, thirdBelow1, i]);
    });
    
    return {
      levelNumber: 4,
      levelName: "Octave",
      pattern: "Triad with scale note doubled an octave lower",
      notes: notes,
      intervals: intervals,
      description: "Level 2 triad with scale note added in bass"
    };
  }

  private generateLevel5(scaleNotes: string[], scaleIntervals: number[]): ElevatorLevel {
    const notes: string[] = [];
    const intervals: number[][] = [];
    
    scaleNotes.forEach((note, i) => {
      // Drop 2: Take shell chord and drop second voice an octave
      const thirdBelow = this.getScaleDegreeBelow(i, 2);
      const fourthBelow = this.getScaleDegreeBelow(i, 3);
      
      const note1 = scaleNotes[fourthBelow];  // Root
      const note2 = scaleNotes[thirdBelow];   // Third (dropped octave)
      const note3 = scaleNotes[i];            // Top note
      const note4 = scaleNotes[thirdBelow];   // Third (original position)
      
      notes.push(`${note1}-${note2}(low)-${note3}-${note4}`);
      intervals.push([fourthBelow, thirdBelow, i, thirdBelow]);
    });
    
    return {
      levelNumber: 5,
      levelName: "Drop 2",
      pattern: "Drop 2 voicing with scale note as highest",
      notes: notes,
      intervals: intervals,
      description: "Four-note chord with second-highest note dropped octave"
    };
  }

  private getScaleDegreeBelow(currentDegree: number, steps: number): number {
    return (currentDegree - steps + 8) % 8;
  }
}
```

## Interval Patterns by Level

### Level 0: Single Note
```
Scale Degree: [0] [1] [2] [3] [4] [5] [6] [7]
Pattern:      [i] [i] [i] [i] [i] [i] [i] [i]
```

### Level 1: Thirds Going Down
```
Scale Degree: [0] [1] [2] [3] [4] [5] [6] [7]
Pattern:      [6,0] [7,1] [0,2] [1,3] [2,4] [3,5] [4,6] [5,7]
```

### Level 2: Triads
```
Scale Degree: [0] [1] [2] [3] [4] [5] [6] [7]
Pattern:      [4,6,0] [5,7,1] [6,0,2] [7,1,3] [0,2,4] [1,3,5] [2,4,6] [3,5,7]
```

### Level 3: Shell Chords (1-3-4)
```
Scale Degree: [0] [1] [2] [3] [4] [5] [6] [7]
Pattern:      [5,6,0] [6,7,1] [7,0,2] [0,1,3] [1,2,4] [2,3,5] [3,4,6] [4,5,7]
```

### Level 4: Octave (Triad + Bass)
```
Scale Degree: [0] [1] [2] [3] [4] [5] [6] [7]
Pattern:      [0,4,6,0] [1,5,7,1] [2,6,0,2] [3,7,1,3] [4,0,2,4] [5,1,3,5] [6,2,4,6] [7,3,5,7]
```

### Level 5: Drop 2
```
Scale Degree: [0] [1] [2] [3] [4] [5] [6] [7]
Pattern:      [5,6,0,6] [6,7,1,7] [7,0,2,0] [0,1,3,1] [1,2,4,2] [2,3,5,3] [3,4,6,4] [4,5,7,5]
```

## Example: C Major 6 Diminished Scale

### Scale Notes: C-D-E-F-G-Ab-A-B
```
Level 0: C, D, E, F, G, Ab, A, B
Level 1: A-C, B-D, C-E, D-F, E-G, F-Ab, G-A, Ab-B
Level 2: G-A-C, Ab-B-D, A-C-E, B-D-F, C-E-G, D-F-Ab, E-G-A, F-Ab-B
Level 3: F-A-C, G-B-D, Ab-C-E, A-D-F, B-E-G, C-F-Ab, D-G-A, E-Ab-B
Level 4: C(low)-G-A-C, D(low)-Ab-B-D, E(low)-A-C-E, F(low)-B-D-F, G(low)-C-E-G, Ab(low)-D-F-Ab, A(low)-E-G-A, B(low)-F-Ab-B
Level 5: F-A(low)-C-A, G-B(low)-D-B, Ab-C(low)-E-C, A-D(low)-F-D, B-E(low)-G-E, C-F(low)-Ab-F, D-G(low)-A-G, E-Ab(low)-B-Ab
```

## Usage Example

```typescript
const scaleGenerator = new DiminishedScaleGenerator();
const elevator = new DiminishedScaleElevator(scaleGenerator);

const result = elevator.generateElevatorSystem('C', 'major6');

// Access specific levels
console.log(result.levels[0].notes); // Level 0: Single notes
console.log(result.levels[2].notes); // Level 2: Triads
console.log(result.levels[5].notes); // Level 5: Drop 2 voicings

// Generate for all scale types
const allElevators = ['major6', 'dominant7', 'minor6', 'dominant7flat5']
  .map(scaleType => elevator.generateElevatorSystem('C', scaleType));
```

## Implementation Notes

1. **Scale Degree Arithmetic**: All calculations use modulo 8 arithmetic since diminished scales have 8 notes
2. **Interval Direction**: "Going down" means moving to lower scale degrees
3. **Octave Handling**: Level 4 and 5 require octave displacement notation
4. **Voice Leading**: Each level maintains smooth voice leading principles
5. **Scale Context**: All intervals are calculated within the specific diminished scale context

This system provides a systematic approach to creating harmonic progressions and voicings that maintain the unique character of each diminished scale type while providing increasing levels of harmonic complexity.