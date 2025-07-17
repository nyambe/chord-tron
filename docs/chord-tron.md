# Technical Specification: Diatonic Chord Construction System

## Core Philosophy
**Chord Definition**: Strict "note//skip note" construction from any given scale, with harmonic objects derived as subsets and inversions of these fundamental structures.

## System Architecture

### 1. **Scale-Based Chord Generator**
```
Diatonic Chord Construction:
Input: Scale + Starting Degree
Process: Take every other note from scale starting at degree
Output: Base chord structure

Example: C-D-E-F-G-Ab-A-B
From G: G-A-C-E (positions 5-6-1-3 in scale)
From A: A-C-E-G (positions 6-1-3-5 in scale)
```

### 2. **Shell Extraction Algorithm**
```
Shell Definition: Specific subset of base chord
Rule: Select positions [1, 3, 4] or [1, 2, 4] from base chord
Not traditional 1-3-7, but structural positions within the constructed chord

G-A-C-E → Shell: G-C-E (positions 1,3,4)
A-C-E-G → Shell: A-C-G (positions 1,2,4)
```

### 3. **Harmonic Object Hierarchy**
```
Base Chord (4 notes): Full note//skip note construction
├── Shell (3 notes): Structural subset
├── Triad (3 notes): Positions 1,2,3 of base chord
├── Dyad (2 notes): Positions 1,2 or 1,3 of base chord
└── Extensions: Continue note//skip pattern beyond 4 notes
```

## Data Structures

### **Scale Context**
```
ScaleContext {
  notes: [Note, Note, Note...] // ordered scale tones
  startingDegree: number // which degree to start chord construction
  chordLength: number // how many notes to extract (default 4)
}
```

### **DiatonicChord**
```
DiatonicChord {
  baseNotes: [Note, Note, Note, Note] // full note//skip construction
  scaleDegrees: [number, number, number, number] // positions in scale
  startingDegree: number
  derivedObjects: {
    shell: [Note, Note, Note],
    triad: [Note, Note, Note],
    dyads: [[Note, Note], [Note, Note]...]
  }
}
```

### **HarmonicObject**
```
HarmonicObject {
  notes: [Note, Note, Note...]
  structuralPositions: [number, number...] // positions within base chord
  type: "base" | "shell" | "triad" | "dyad"
  inversion: number // 0 = root position, 1 = first inversion, etc.
}
```

## Core Algorithms

### **1. Diatonic Chord Construction**
```
buildDiatonicChord(scale, startingDegree) → {
  1. Position cursor at startingDegree in scale
  2. Extract every other note for desired length
  3. Handle scale wrapping (octave continuation)
  4. Return ordered note array with scale positions
}

Example:
Scale: [C, D, E, F, G, Ab, A, B]
Starting at G (position 5):
- Take G (pos 5)
- Skip Ab (pos 6)
- Take A (pos 7)
- Skip B (pos 8)
- Take C (pos 1, next octave)
- Skip D (pos 2)
- Take E (pos 3)
Result: [G, A, C, E]
```

### **2. Shell Extraction**
```
extractShell(baseChord) → {
  // Shell = positions 1, 3, 4 of base chord
  // OR positions 1, 2, 4 depending on chord structure
  
  if (baseChord.length === 4) {
    return [baseChord[0], baseChord[2], baseChord[3]]
  }
  // Define rules for other chord lengths
}
```

### **3. Inversion Generator**
```
generateInversions(harmonicObject) → {
  inversions = []
  for (i = 0; i < harmonicObject.notes.length; i++) {
    inverted = rotateArray(harmonicObject.notes, i)
    inversions.push({
      notes: inverted,
      inversion: i,
      bassNote: inverted[0]
    })
  }
  return inversions
}
```

### **4. Interval Redefinition**
```
getStructuralInterval(note1, note2, baseChord) → {
  // "Third" = interval from root to 3rd note of base chord
  // "Fifth" = interval from root to 4th note of base chord
  // "Sixth" = octave below the "third" in this system
  
  pos1 = findPositionInChord(note1, baseChord)
  pos2 = findPositionInChord(note2, baseChord)
  
  return calculateStructuralInterval(pos1, pos2)
}
```

## Visualization Requirements

### **Chord Construction Display**
```
Visual Elements:
├── Scale layout with note//skip pattern highlighted
├── Base chord extraction visualization
├── Shell derivation showing selected positions
├── Inversion cascade (all possible bass notes)
└── Fretboard mappings for each variant
```

### **Study Interface**
```
Interactive Controls:
├── Scale selector
├── Starting degree picker
├── Chord length adjuster
├── Shell position customizer
├── Inversion navigator
├── Fretboard position cycler
```

## Implementation Functions

### **Primary Constructor**
```
buildChordSystem(scale, startingDegree) → {
  baseChord: DiatonicChord
  shells: HarmonicObject[]
  triads: HarmonicObject[]
  dyads: HarmonicObject[]
  inversions: HarmonicObject[]
  fretboardPositions: Voicing[]
}
```

### **Shell Variants**
```
generateShellVariants(baseChord) → {
  // Generate all possible 3-note subsets
  // Rank by structural importance
  // Return ordered array of shell possibilities
}
```

### **Study Pattern Generator**
```
generateStudySequence(scale, pattern) → {
  // Create systematic study sequences
  // Move through scale degrees
  // Generate chord progressions based on this system
  // Provide voice leading between structures
}
```

## Key Differences from Traditional Theory

1. **No Traditional Intervals**: "Third" and "fifth" are positions in the constructed chord, not interval measurements
2. **Structural Shells**: Shell chords are subsets of the base chord, not traditional 1-3-7 voicings
3. **Diatonic Focus**: Everything derives from the scale's internal structure
4. **Inversion Equality**: All inversions are equally valid expressions of the same harmonic object
5. **Sixth Redefinition**: "Sixth" is the octave-displaced third from the chord structure

This system provides a pure study environment for understanding diatonic harmony through systematic construction rather than traditional chord naming conventions.