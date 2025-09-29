# Drone Metronome App - Technical Specification

## Overview
A progressive drone metronome for jazz practice that cycles through tones over specified time periods, with optional circle of fifths navigation. Integrates into existing Nuxt/Nuxt UI jazz practice application.

## Core Functionality

### 1. Metronome Component
- Audible click at set BPM (40-300 range)
- Visual beat indicator (flashing or pulsing UI element)
- Start/Stop/Reset controls

### 2. Drone Generator
- Continuous tone using Web Audio API OscillatorNode
- Supports multiple simultaneous tones (unison, octaves, fifths)
- Waveform selection: sine, square, sawtooth, triangle
- Volume control independent from metronome
- Smooth fade in/out (200ms) when starting/stopping

### 3. Tone Progression System
The core innovation - tones change over time:

**Time-based progression:**
- User sets duration per tone: 1, 2, 5, 10, or 15 minutes
- After duration expires, move to next tone
- Option to stop after completing all tones or loop continuously

**Beat-based progression:**
- Alternative: progress after X beats instead of time
- Useful for practicing specific bar counts (4, 8, 16, 32 beats per tone)

**Tone selection modes:**
- **Manual List**: User selects specific tones (e.g., Dm7, G7, Cmaj7)
- **Circle of Fifths**: Automatic progression through circle
- **Custom Sequence**: User defines any progression pattern

## User Interface

### Main Controls Panel
```
┌─────────────────────────────────────┐
│ Drone Metronome Practice            │
├─────────────────────────────────────┤
│ BPM: [────●────] 120                │
│                                      │
│ ○ Time-based  ○ Beat-based          │
│   Duration: [2 min ▾]               │
│   Beats per tone: [__]              │
│                                      │
│ Progression Mode:                   │
│   ○ Manual  ○ Circle of 5ths        │
│                                      │
│ Current Tone: Dm7                   │
│ Next: G7                            │
│                                      │
│ Time remaining: 1:34                │
│ Beat count: 142/240                 │
│                                      │
│ [▶ Start] [⏸ Pause] [⏹ Stop]       │
└─────────────────────────────────────┘
```

### Tone Selection Panel
```
┌─────────────────────────────────────┐
│ Tone Selection                       │
├─────────────────────────────────────┤
│ Add tones:                          │
│ [C] [C#] [D] [Eb] [E] [F] [F#]     │
│ [G] [Ab] [A] [Bb] [B]              │
│                                      │
│ Selected sequence:                  │
│ ┌─────────────────────────────────┐ │
│ │ 1. Dm7    [↑] [↓] [×]           │ │
│ │ 2. G7     [↑] [↓] [×]           │ │
│ │ 3. Cmaj7  [↑] [↓] [×]           │ │
│ └─────────────────────────────────┘ │
│                                      │
│ ○ Loop  ○ Stop after sequence       │
└─────────────────────────────────────┘
```

### Audio Settings Panel
```
┌─────────────────────────────────────┐
│ Audio Settings                       │
├─────────────────────────────────────┤
│ Metronome Volume: [──●──] 70%       │
│ Click Sound: [Woodblock ▾]          │
│                                      │
│ Drone Volume: [────●] 50%           │
│ Waveform: [Sine ▾]                  │
│ Octave: [4 ▾]                       │
│                                      │
│ Additional Tones:                   │
│ □ +Octave above                     │
│ □ +Fifth above                      │
│ □ +Octave below                     │
└─────────────────────────────────────┘
```

## Technical Architecture

### Component Structure
```
/pages/practice/drone-metronome.vue (main page)
/components/practice/
  ├── MetronomeControls.vue
  ├── DroneControls.vue
  ├── ToneSelector.vue
  ├── ProgressionDisplay.vue
  └── AudioSettings.vue

/composables/
  ├── useMetronome.ts
  ├── useDrone.ts
  └── useToneProgression.ts
```

### State Management
Use Vue 3 Composition API with reactive state:

```typescript
interface DroneMetronomeState {
  // Metronome
  bpm: number
  isPlaying: boolean
  currentBeat: number
  
  // Progression
  progressionMode: 'time' | 'beats'
  durationMinutes: number
  beatsPerTone: number
  
  // Tones
  toneSelectionMode: 'manual' | 'circleOfFifths'
  selectedTones: string[]
  currentToneIndex: number
  shouldLoop: boolean
  
  // Audio
  metronomeVolume: number
  droneVolume: number
  waveform: 'sine' | 'square' | 'sawtooth' | 'triangle'
  octave: number
}
```

### Web Audio API Implementation

**Metronome Click:**
```javascript
// Use OscillatorNode for sharp, percussive click
const click = () => {
  const osc = audioContext.createOscillator()
  const gain = audioContext.createGain()
  
  osc.frequency.value = 1000 // 1kHz click
  osc.connect(gain)
  gain.connect(audioContext.destination)
  
  gain.gain.value = metronomeVolume
  gain.gain.exponentialRampToValueAtTime(
    0.01, 
    audioContext.currentTime + 0.05
  )
  
  osc.start(audioContext.currentTime)
  osc.stop(audioContext.currentTime + 0.05)
}
```

**Drone Tone:**
```javascript
// Persistent oscillator that changes frequency
let droneOscillator = null
let droneGain = null

const startDrone = (frequency) => {
  droneOscillator = audioContext.createOscillator()
  droneGain = audioContext.createGain()
  
  droneOscillator.type = waveform
  droneOscillator.frequency.value = frequency
  droneOscillator.connect(droneGain)
  droneGain.connect(audioContext.destination)
  
  // Fade in
  droneGain.gain.value = 0
  droneGain.gain.linearRampToValueAtTime(
    droneVolume,
    audioContext.currentTime + 0.2
  )
  
  droneOscillator.start()
}

const changeDroneTone = (newFrequency) => {
  // Smooth frequency transition
  droneOscillator.frequency.exponentialRampToValueAtTime(
    newFrequency,
    audioContext.currentTime + 0.5
  )
}
```

**Timing Precision:**
```javascript
// Use Web Audio API's precise timing, not setTimeout
let nextNoteTime = 0
const scheduleAheadTime = 0.1 // Schedule 100ms ahead
const lookahead = 25 // Check every 25ms

const scheduler = () => {
  while (nextNoteTime < audioContext.currentTime + scheduleAheadTime) {
    scheduleNote(nextNoteTime)
    nextNoteTime += 60.0 / bpm // Calculate next beat time
  }
}

// Run scheduler with setInterval
const timerID = setInterval(() => scheduler(), lookahead)
```

## Circle of Fifths Implementation

```javascript
const circleOfFifths = [
  'C', 'G', 'D', 'A', 'E', 'B', 'F#/Gb', 'Db', 'Ab', 'Eb', 'Bb', 'F'
]

const getNextInCircle = (currentNote) => {
  const index = circleOfFifths.indexOf(currentNote)
  return circleOfFifths[(index + 1) % 12]
}

// For reverse direction
const getPreviousInCircle = (currentNote) => {
  const index = circleOfFifths.indexOf(currentNote)
  return circleOfFifths[(index - 1 + 12) % 12]
}
```

## Note Frequency Mapping

```javascript
const noteFrequencies = {
  'C': [16.35, 32.70, 65.41, 130.81, 261.63, 523.25, 1046.50],
  'C#': [17.32, 34.65, 69.30, 138.59, 277.18, 554.37, 1108.73],
  'D': [18.35, 36.71, 73.42, 146.83, 293.66, 587.33, 1174.66],
  'Eb': [19.45, 38.89, 77.78, 155.56, 311.13, 622.25, 1244.51],
  'E': [20.60, 41.20, 82.41, 164.81, 329.63, 659.25, 1318.51],
  'F': [21.83, 43.65, 87.31, 174.61, 349.23, 698.46, 1396.91],
  'F#': [23.12, 46.25, 92.50, 185.00, 369.99, 739.99, 1479.98],
  'G': [24.50, 49.00, 98.00, 196.00, 392.00, 783.99, 1567.98],
  'Ab': [25.96, 51.91, 103.83, 207.65, 415.30, 830.61, 1661.22],
  'A': [27.50, 55.00, 110.00, 220.00, 440.00, 880.00, 1760.00],
  'Bb': [29.14, 58.27, 116.54, 233.08, 466.16, 932.33, 1864.66],
  'B': [30.87, 61.74, 123.47, 246.94, 493.88, 987.77, 1975.53]
}

// Get frequency for note at specific octave
const getFrequency = (note, octave) => {
  return noteFrequencies[note][octave]
}
```

## Presets & Common Use Cases

### Jazz ii-V-I Practice
```javascript
const jazzPresets = {
  'Major ii-V-I': ['Dm7', 'G7', 'Cmaj7'],
  'Minor ii-V-i': ['Dm7b5', 'G7b9', 'Cm7'],
  'Rhythm Changes A': ['Bbmaj7', 'G7', 'Cm7', 'F7'],
  'Giant Steps': ['Bmaj7', 'D7', 'Gmaj7', 'Bb7', 'Ebmaj7'],
}
```

### Modal Practice
```javascript
const modalPresets = {
  'Dorian': 'D',
  'Phrygian': 'E',
  'Lydian': 'F',
  'Mixolydian': 'G',
  'Aeolian': 'A',
  'Locrian': 'B'
}
```

## Integration with Existing App

1. Add route: `/pages/practice/drone-metronome.vue`
2. Update navigation to include new tool
3. Share Nuxt UI theming and component styles
4. Optional: Link with existing chord display (show chord diagrams for current tone)
5. Consider saving user presets to localStorage or user account

## Persistence & Settings

Save user preferences:
- Last used BPM
- Favorite tone sequences
- Audio settings (volumes, waveform)
- Custom preset progressions

Use Nuxt's `useState` or `useLocalStorage` composable.

## Accessibility Considerations

- Keyboard controls (Space = play/pause, Arrow keys = adjust BPM)
- ARIA labels for all controls
- Visual indicators for hearing-impaired users (pulsing beat indicator)
- Respect `prefers-reduced-motion` for animations

## Future Enhancements

- MIDI output support
- Complex time signatures (3/4, 5/4, 7/8)
- Polyrhythms
- Record practice sessions
- Integration with practice log/tracking
- Share progression presets with community
- Subdivision options (eighth notes, triplets)
- Visual metronome (conductor pattern)

## Testing Checklist

- [ ] Metronome maintains accurate tempo across BPM range
- [ ] Drone tone transitions smoothly between notes
- [ ] Time-based progression switches at correct intervals
- [ ] Beat-based progression counts accurately
- [ ] Circle of fifths navigates correctly
- [ ] Audio context handles browser autoplay policies
- [ ] Works on mobile devices (iOS Safari, Chrome Android)
- [ ] No audio glitches when switching tones
- [ ] Cleanup on component unmount (stop oscillators)
- [ ] Responsive UI on different screen sizes