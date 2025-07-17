# Diminished Scale System - Technical Specification

## Core Theory

### Interval System
The system uses a 12-tone chromatic scale with specific interval definitions:

```
0  = root
1  = minor_second
2  = second  (major second)
3  = minor_third
4  = third  (major third)
5  = fourth
6  = fifth_dim (diminished fifth)
7  = fifth
8  = sixth_dim/fifth_aug (diminished sixth / augmented fifth)
9  = sixth
10 = dominant (minor seventh)
11 = seventh (major seventh)
```

### Scale Construction Principle
All diminished scales follow the same construction pattern:
1. **Primary Chord**: 4 notes forming the main chord type
2. **Unrelated Diminished Chord**: Always uses intervals [2, 5, 8, 11] (second, fourth, sixth_dim, seventh)
3. **Complete Scale**: Interleaving of primary chord and unrelated diminished chord

### The Four Scale Types

| Scale Type | Primary Chord Intervals | Primary Chord Notes | Complete Scale Intervals |
|------------|------------------------|-------------------|-------------------------|
| Major 6 Diminished | [0, 4, 7, 9] | root, third, fifth, sixth | [0, 2, 4, 5, 7, 8, 9, 11] |
| Dominant 7 Diminished | [0, 4, 7, 10] | root, third, fifth, dominant | [0, 2, 4, 5, 7, 8, 10, 11] |
| Minor 6 Diminished | [0, 3, 7, 9] | root, minor_third, fifth, sixth | [0, 2, 3, 5, 7, 8, 9, 11] |
| Dominant 7♭5 Diminished | [0, 4, 6, 10] | root, third, fifth_dim, dominant | [0, 2, 4, 5, 6, 8, 10, 11] |

## Data Structures

### Core Data Types
```typescript
interface ScaleResult {
  scaleName: string;
  intervals: number[];
  intervalNames: string[];
  notes: string[];
  primaryChord: string[];
  unrelatedDim: string[];
}

interface ScaleDefinition {
  name: string;
  primaryChordIntervals: number[];
  completeScaleIntervals: number[];
}
```

### Constants
```typescript
const CHROMATIC_NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

const INTERVAL_NAMES = {
  0: 'root',
  1: 'minor_second',
  2: 'second',
  3: 'minor_third',
  4: 'third',
  5: 'fourth',
  6: 'fifth_dim',
  7: 'fifth',
  8: 'sixth_dim/fifth_aug',
  9: 'sixth',
  10: 'dominant',
  11: 'seventh'
};

const UNRELATED_DIM_INTERVALS = [2, 5, 8, 11]; // second, fourth, sixth_dim, seventh

const SCALE_DEFINITIONS = {
  major6: {
    name: 'Major 6 Diminished',
    primaryChordIntervals: [0, 4, 7, 9],
    completeScaleIntervals: [0, 2, 4, 5, 7, 8, 9, 11]
  },
  dominant7: {
    name: 'Dominant 7 Diminished',
    primaryChordIntervals: [0, 4, 7, 10],
    completeScaleIntervals: [0, 2, 4, 5, 7, 8, 10, 11]
  },
  minor6: {
    name: 'Minor 6 Diminished',
    primaryChordIntervals: [0, 3, 7, 9],
    completeScaleIntervals: [0, 2, 3, 5, 7, 8, 9, 11]
  },
  dominant7flat5: {
    name: 'Dominant 7♭5 Diminished',
    primaryChordIntervals: [0, 4, 6, 10],
    completeScaleIntervals: [0, 2, 4, 5, 6, 8, 10, 11]
  }
};
```

## Core Algorithms

### 1. Note/Semitone Conversion
```typescript
function noteToSemitone(note: string): number {
  // Handle flats and sharps
  const cleanNote = note.replace(/♭/g, 'b').replace(/♯/g, '#');
  
  if (cleanNote.includes('b')) {
    const baseNote = cleanNote.replace('b', '');
    const semitone = CHROMATIC_NOTES.indexOf(baseNote) - 1;
    return semitone < 0 ? semitone + 12 : semitone;
  }
  
  return CHROMATIC_NOTES.indexOf(cleanNote);
}

function semitoneToNote(semitone: number): string {
  return CHROMATIC_NOTES[((semitone % 12) + 12) % 12];
}
```

### 2. Interval Name Resolution
```typescript
function getIntervalNames(intervals: number[]): string[] {
  return intervals.map(interval => INTERVAL_NAMES[interval]);
}
```

### 3. Scale Generation Core Logic
```typescript
function generateScale(root: string, scaleType: string): ScaleResult {
  const definition = SCALE_DEFINITIONS[scaleType];
  const rootSemitone = noteToSemitone(root);
  
  // Generate all notes in the scale
  const notes = definition.completeScaleIntervals.map(interval => {
    const semitone = (rootSemitone + interval) % 12;
    return semitoneToNote(semitone);
  });
  
  // Extract primary chord (positions 0, 2, 4, 6 in the complete scale)
  const primaryChord = [notes[0], notes[2], notes[4], notes[6]];
  
  // Extract unrelated diminished chord (positions 1, 3, 5, 7 in the complete scale)
  const unrelatedDim = [notes[1], notes[3], notes[5], notes[7]];
  
  return {
    scaleName: `${root} ${definition.name}`,
    intervals: definition.completeScaleIntervals,
    intervalNames: getIntervalNames(definition.completeScaleIntervals),
    notes: notes,
    primaryChord: primaryChord,
    unrelatedDim: unrelatedDim
  };
}
```

### 4. Batch Generation
```typescript
function generateAllScales(root: string): Record<string, ScaleResult> {
  return {
    major6: generateScale(root, 'major6'),
    dominant7: generateScale(root, 'dominant7'),
    minor6: generateScale(root, 'minor6'),
    dominant7flat5: generateScale(root, 'dominant7flat5')
  };
}
```

## Implementation Examples

### JavaScript Implementation
```javascript
class DiminishedScaleGenerator {
  constructor() {
    this.chromaticNotes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
    this.intervalNames = {
      0: 'root', 1: 'minor_second', 2: 'second', 3: 'minor_third',
      4: 'third', 5: 'fourth', 6: 'fifth_dim', 7: 'fifth',
      8: 'sixth_dim/fifth_aug', 9: 'sixth', 10: 'dominant', 11: 'seventh'
    };
    this.scaleDefinitions = {
      major6: { name: 'Major 6 Diminished', intervals: [0, 2, 4, 5, 7, 8, 9, 11] },
      dominant7: { name: 'Dominant 7 Diminished', intervals: [0, 2, 4, 5, 7, 8, 10, 11] },
      minor6: { name: 'Minor 6 Diminished', intervals: [0, 2, 3, 5, 7, 8, 9, 11] },
      dominant7flat5: { name: 'Dominant 7♭5 Diminished', intervals: [0, 2, 4, 5, 6, 8, 10, 11] }
    };
  }

  noteToSemitone(note) {
    const cleanNote = note.replace(/♭/g, 'b').replace(/♯/g, '#');
    if (cleanNote.includes('b')) {
      const baseNote = cleanNote.replace('b', '');
      const semitone = this.chromaticNotes.indexOf(baseNote) - 1;
      return semitone < 0 ? semitone + 12 : semitone;
    }
    return this.chromaticNotes.indexOf(cleanNote);
  }

  semitoneToNote(semitone) {
    return this.chromaticNotes[((semitone % 12) + 12) % 12];
  }

  generateScale(root, scaleType) {
    const definition = this.scaleDefinitions[scaleType];
    const rootSemitone = this.noteToSemitone(root);
    
    const notes = definition.intervals.map(interval => {
      const semitone = (rootSemitone + interval) % 12;
      return this.semitoneToNote(semitone);
    });
    
    return {
      scaleName: `${root} ${definition.name}`,
      intervals: definition.intervals,
      intervalNames: definition.intervals.map(i => this.intervalNames[i]),
      notes: notes,
      primaryChord: [notes[0], notes[2], notes[4], notes[6]],
      unrelatedDim: [notes[1], notes[3], notes[5], notes[7]]
    };
  }

  generateAllScales(root) {
    return Object.keys(this.scaleDefinitions).reduce((acc, scaleType) => {
      acc[scaleType] = this.generateScale(root, scaleType);
      return acc;
    }, {});
  }
}
```

### Python Implementation (Clean)
```python
class DiminishedScaleGenerator:
    def __init__(self):
        self.chromatic_notes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
        self.interval_names = {
            0: 'root', 1: 'minor_second', 2: 'second', 3: 'minor_third',
            4: 'third', 5: 'fourth', 6: 'fifth_dim', 7: 'fifth',
            8: 'sixth_dim/fifth_aug', 9: 'sixth', 10: 'dominant', 11: 'seventh'
        }
        self.scale_definitions = {
            'major6': {'name': 'Major 6 Diminished', 'intervals': [0, 2, 4, 5, 7, 8, 9, 11]},
            'dominant7': {'name': 'Dominant 7 Diminished', 'intervals': [0, 2, 4, 5, 7, 8, 10, 11]},
            'minor6': {'name': 'Minor 6 Diminished', 'intervals': [0, 2, 3, 5, 7, 8, 9, 11]},
            'dominant7flat5': {'name': 'Dominant 7♭5 Diminished', 'intervals': [0, 2, 4, 5, 6, 8, 10, 11]}
        }
    
    def note_to_semitone(self, note):
        clean_note = note.replace('♭', 'b').replace('♯', '#')
        if 'b' in clean_note:
            base_note = clean_note.replace('b', '')
            semitone = self.chromatic_notes.index(base_note) - 1
            return semitone if semitone >= 0 else semitone + 12
        return self.chromatic_notes.index(clean_note)
    
    def semitone_to_note(self, semitone):
        return self.chromatic_notes[semitone % 12]
    
    def generate_scale(self, root, scale_type):
        definition = self.scale_definitions[scale_type]
        root_semitone = self.note_to_semitone(root)
        
        notes = [self.semitone_to_note((root_semitone + interval) % 12) 
                for interval in definition['intervals']]
        
        return {
            'scale_name': f"{root} {definition['name']}",
            'intervals': definition['intervals'],
            'interval_names': [self.interval_names[i] for i in definition['intervals']],
            'notes': notes,
            'primary_chord': [notes[0], notes[2], notes[4], notes[6]],
            'unrelated_dim': [notes[1], notes[3], notes[5], notes[7]]
        }
    
    def generate_all_scales(self, root):
        return {scale_type: self.generate_scale(root, scale_type) 
                for scale_type in self.scale_definitions}
```

## API Design

### Core Interface
```typescript
interface DiminishedScaleAPI {
  generateScale(root: string, scaleType: string): ScaleResult;
  generateAllScales(root: string): Record<string, ScaleResult>;
  getAvailableScaleTypes(): string[];
  validateNote(note: string): boolean;
  transposeScale(scale: ScaleResult, semitones: number): ScaleResult;
}
```

### Usage Examples
```javascript
const generator = new DiminishedScaleGenerator();

// Generate single scale
const cMajor6 = generator.generateScale('C', 'major6');

// Generate all scales for a root
const allCScales = generator.generateAllScales('C');

// Results structure
console.log(cMajor6.scaleName);      // "C Major 6 Diminished"
console.log(cMajor6.notes);          // ['C', 'D', 'E', 'F', 'G', 'Ab', 'A', 'B']
console.log(cMajor6.primaryChord);   // ['C', 'E', 'G', 'A']
console.log(cMajor6.unrelatedDim);   // ['D', 'F', 'Ab', 'B']
```

## Testing Framework

### Test Cases
```javascript
const testCases = [
  { root: 'C', scaleType: 'major6', expectedNotes: ['C', 'D', 'E', 'F', 'G', 'Ab', 'A', 'B'] },
  { root: 'F#', scaleType: 'dominant7', expectedNotes: ['F#', 'G#', 'A#', 'B', 'C#', 'D', 'E', 'F'] },
  { root: 'Bb', scaleType: 'minor6', expectedNotes: ['Bb', 'C', 'Db', 'Eb', 'F', 'G', 'G#', 'A'] }
];

function runTests() {
  const generator = new DiminishedScaleGenerator();
  testCases.forEach(test => {
    const result = generator.generateScale(test.root, test.scaleType);
    console.assert(
      JSON.stringify(result.notes) === JSON.stringify(test.expectedNotes),
      `Failed: ${test.root} ${test.scaleType}`
    );
  });
}
```

## Extensions and Modifications

### Additional Features
1. **Transposition**: Shift existing scales by semitones
2. **Enharmonic Equivalents**: Handle note name preferences (C# vs Db)
3. **MIDI Note Numbers**: Convert to/from MIDI values
4. **Scale Degrees**: Return scale degrees instead of note names
5. **Chord Extensions**: Generate extended chords from scales

### Performance Considerations
- Pre-compute interval tables for faster lookups
- Cache frequently used scales
- Use lookup tables for note conversions
- Implement lazy loading for large datasets

This specification provides a complete foundation for implementing the diminished scale system in any programming language while maintaining separation of concerns and clean architecture.