# Chord-Tron: Key Features & Functional Requirements

## Overview
This document outlines the core functional features of Chord-Tron, complementing the theoretical framework detailed in `chord-tron-theory.md`. These features provide practical tools for guitar chord-melody study and practice.

## 1. Scale-Based Chord Generator

### Core Function
Generates diatonic chords from any given scale using the note//skip note construction pattern.

### Input Parameters
- **Scale**: Array of notes in order (e.g., `['C', 'D', 'E', 'F', 'G', 'Ab', 'A', 'B']`)
- **Starting Degree**: Scale degree to begin chord construction (1-based indexing)
- **Chord Length**: Number of notes to extract (default: 4)

### Output
- **Base Chord Notes**: Array of notes following the note//skip pattern
- **Scale Positions**: Corresponding scale degree positions for each note
- **Octave Information**: Handles automatic octave wrapping for scale traversal

### Example
```
Input: 
  Scale: [C, D, E, F, G, Ab, A, B]
  Starting Degree: 5 (G)
  Chord Length: 4

Output:
  Base Chord: [G, A, C, E]
  Scale Positions: [5, 6, 1, 3]
  Octave Wrap: C and E are in next octave
```

## 2. Elevator Study System

### Purpose
Progressive voicing complexity system for systematic chord-melody practice, advancing from single notes to complex chord structures.

### Level Definitions

#### **Level 0: Single Note**
- **Concept**: Isolate any scale degree on a specific string
- **Output**: Single note placement on target string
- **Use Case**: Melodic line practice, note location mastery

#### **Level 1: Thirds**
- **Concept**: Pair each scale degree with its diatonic third above
- **Construction**: Root + 3rd position from base chord
- **Output**: 2-note voicing (dyad)

#### **Level 2: Triads**
- **Concept**: Standard 1‑3‑5 from the diatonic chord
- **Construction**: First three notes of base chord construction
- **Output**: 3-note voicing (triad)

#### **Level 3: Shells**
- **Concept**: 3-note shell subsets of base chord
- **Construction**: Positions [1,3,4] or [1,2,4] from base chord
- **Output**: 3-note shell voicing
- **Note**: Not traditional 1-3-7, but structural positions

#### **Level 4: Octave**
- **Concept**: Single note plus its octave
- **Construction**: Root note + same note one octave higher/lower
- **Output**: 2-note voicing with octave doubling

#### **Level 5: Drop 2**
- **Concept**: Revoicing by dropping the second-highest note an octave
- **Construction**: Take base chord, move 2nd note down one octave
- **Output**: Revoiced chord with specific voice leading

#### **Level 6: Drop 3**
- **Concept**: Revoicing by dropping the third-highest note an octave
- **Construction**: Take base chord, move 3rd note down one octave
- **Output**: Revoiced chord with altered bass line

#### **Level 7: Drop 2 & 4**
- **Concept**: Combined revoicing pattern
- **Construction**: Drop both 2nd and 4th notes of base chord an octave
- **Output**: Complex revoicing with multiple voice movements

#### **Level 8: Double Octaves**
- **Concept**: Two-note voicing with octave doubling on multiple voices
- **Construction**: Select two chord tones, double each at octave
- **Output**: 4-note voicing with octave reinforcement

## 3. Voicing Generation System

### Algorithmic Approach
For any selected scale and degree, the system derives voicings per level by analyzing structural positions within the base chord, not traditional interval relationships.

### String Mapping Features

#### **Target String Assignment**
- **High/Melodic Strings**: 1st and 2nd strings for melody lines
- **Mid-Range**: 3rd and 4th strings for harmonic support
- **Low/Harmonic**: 5th and 6th strings for bass foundation

#### **Voicing Position Modes**

##### **High-Voicing Mode**
- **Target**: Highest note of voicing placed on specified string
- **Use Case**: Melody on top, harmony below
- **Output**: Chord shapes with melody note as highest voice

##### **Low-Voicing Mode**
- **Target**: Lowest note of voicing placed on specified string set
- **Use Case**: Bass line foundation, harmony above
- **Output**: Chord shapes with bass note as lowest voice

## 4. Note Identification & Analysis

### Chord Tone Identification
For any generated voicing, the system provides:

#### **Note Position in Chord**
- **Structural Position**: Which position in the base chord (1st, 2nd, 3rd, 4th)
- **Scale Degree**: Original scale degree number
- **Chord Function**: Role within the harmonic structure

#### **Contextual Analysis Examples**

##### **G on 2nd String (High Voicing)**
- **Query**: "Which voicings have G as the highest note?"
- **Output**: 
  - All Level 0-8 voicings where G appears on the 2nd string
  - G's function in each voicing (root, 3rd, shell tone, etc.)
  - Corresponding lower voices for each option

##### **G on 4th String (Low Voicing)**
- **Query**: "Which voicings have G as the lowest note?"
- **Output**:
  - All voicings with G in bass position on 4th string
  - Upper voice options for each bass G voicing
  - Structural analysis of G's harmonic function

### Practical Application
This system enables students to:
1. **Target specific notes** on specific strings
2. **Understand harmonic function** of each note placement
3. **Progress systematically** through complexity levels
4. **Maintain voice leading** awareness across level transitions
5. **Practice both melody-focused** (high voicing) and **bass-focused** (low voicing) approaches

## Integration Notes
This feature set integrates with the theoretical framework in `chord-tron-theory.md` to provide a complete study environment where theoretical understanding translates directly into practical fretboard application. 