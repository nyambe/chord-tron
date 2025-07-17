<script setup lang="ts">
import { ref, onMounted, watch, nextTick } from 'vue';

interface Props {
  chordNotes: string[];
  chordName?: string;
  targetString?: number;
  width?: number;
  height?: number;
}

interface Emits {
  (e: 'error', error: string): void;
  (e: 'rendered'): void;
}

const props = withDefaults(defineProps<Props>(), {
  chordName: 'Chord',
  targetString: 1,
  width: 200,
  height: 240
});

const emit = defineEmits<Emits>();

const containerRef = ref<HTMLDivElement | null>(null);
const isLoading = ref(true);
const renderError = ref<string | null>(null);

// Initialize component
onMounted(async () => {
  try {
    await renderChordDiagram();
  } catch (error) {
    console.error('Error in VexChordDiagram:', error);
    renderError.value = 'Failed to render chord diagram';
    emit('error', 'Failed to render chord diagram');
  } finally {
    isLoading.value = false;
  }
});

// Watch for prop changes
watch([() => props.chordNotes, () => props.targetString, () => props.chordName], async () => {
  await renderChordDiagram();
});

// Render actual VexChord diagram
const renderChordDiagram = async () => {
  if (!containerRef.value || props.chordNotes.length === 0) {
    return;
  }

  try {
    // Clear previous diagram
    containerRef.value.innerHTML = '';
    
    // Import VexChords
    const { ChordBox } = await import('vexchords');
    
    // Create unique ID for this component instance
    const diagramId = `chord-diagram-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    // Create container div with unique ID
    const diagramDiv = document.createElement('div');
    diagramDiv.id = diagramId;
    containerRef.value.appendChild(diagramDiv);
    
    // Convert chord notes to fret positions
    const chordData = convertNotesToFretPositions(props.chordNotes, props.targetString);
    
    // Create ChordBox instance
    const chord = new ChordBox(`#${diagramId}`, {
      width: props.width,
      height: props.height,
      numStrings: 6,
      numFrets: 5,
      showTuning: true,
      strokeColor: '#333',
      fillColor: '#000',
      fontColor: '#333',
      fontSize: '10px',
      tuning: ['E', 'A', 'D', 'G', 'B', 'E']
    });
    
    // Draw the chord
    chord.draw(chordData);
    
    emit('rendered');
    
  } catch (error) {
    console.error('Error rendering VexChord diagram:', error);
    renderError.value = 'Failed to render chord diagram';
    emit('error', 'Failed to render chord diagram');
  }
};

// Convert chord notes to VexChord fret positions
const convertNotesToFretPositions = (notes: string[], targetString: number) => {
  // Debug logging
  console.log('VexChords: Converting notes:', notes, 'Target string:', targetString);
  
  // Standard guitar tuning (strings 1-6: E A D G B E)
  const tuning = ['E', 'A', 'D', 'G', 'B', 'E'];
  const chromatic = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  
  // Function to calculate fret position for a note on a string
  const calculateFret = (note: string, stringIndex: number): number => {
    const openStringNote = tuning[stringIndex];
    const openStringIndex = chromatic.indexOf(openStringNote);
    const noteIndex = chromatic.indexOf(note);
    
    if (openStringIndex === -1 || noteIndex === -1) {
      return 0; // Default to open string if note not found
    }
    
    let fret = (noteIndex - openStringIndex + 12) % 12;
    
    // If fret is too high, try next octave down
    if (fret > 12) fret = fret - 12;
    
    return fret;
  };
  
  // Create chord voicing based on target string and chord structure
  const chord: Array<[number, number | string]> = [];
  
  // Strategy: Create practical guitar voicings based on note count and target string
  if (notes.length === 1) {
    // Single note - place on target string
    const fret = calculateFret(notes[0], targetString - 1);
    chord.push([targetString, fret]);
  } else if (notes.length === 2) {
    // Dyad - place on adjacent strings
    const fret1 = calculateFret(notes[0], targetString - 1);
    const nextString = Math.min(targetString + 1, 6);
    const fret2 = calculateFret(notes[1], nextString - 1);
    chord.push([targetString, fret1]);
    chord.push([nextString, fret2]);
  } else if (notes.length === 3) {
    // Triad - use a practical 3-note voicing
    // Place notes on strings starting from target string
    notes.forEach((note, index) => {
      const stringNum = targetString + index;
      if (stringNum <= 6) {
        const fret = calculateFret(note, stringNum - 1);
        chord.push([stringNum, fret]);
      }
    });
  } else {
    // 4+ notes - distribute across middle strings for best playability
    const preferredStrings = [2, 3, 4, 5]; // Avoid low E and high E for complex chords
    
    notes.forEach((note, index) => {
      if (index < preferredStrings.length) {
        const stringNum = preferredStrings[index];
        const fret = calculateFret(note, stringNum - 1);
        chord.push([stringNum, fret]);
      }
    });
  }
  
  // Fill in muted strings for strings not used
  for (let i = 1; i <= 6; i++) {
    if (!chord.some(([str]) => str === i)) {
      chord.push([i, 'x']);
    }
  }
  
  // Debug logging
  console.log('VexChords: Final chord data:', chord);
  
  return {
    chord: chord,
    tuning: tuning
  };
};

// Test VexChord loading
const testVexChord = async () => {
  try {
    const VexChords = await import('vexchords');
    console.log('VexChords loaded successfully:', VexChords);
    await renderChordDiagram();
    return true;
  } catch (error) {
    console.error('VexChords failed to load:', error);
    return false;
  }
};

// Test function to be called from browser console
(window as any).testVexChord = testVexChord;
</script>

<template>
  <div class="vex-chord-diagram">
    <div v-if="isLoading" class="flex items-center justify-center h-60">
      <div class="text-center">
        <UIcon name="i-heroicons-arrow-path" class="w-8 h-8 animate-spin mx-auto mb-2" />
        <p class="text-sm text-gray-500">Loading chord diagram...</p>
      </div>
    </div>
    
    <div v-else-if="renderError" class="flex items-center justify-center h-60">
      <div class="text-center">
        <UIcon name="i-heroicons-exclamation-triangle" class="w-8 h-8 text-red-500 mx-auto mb-2" />
        <p class="text-sm text-red-500">{{ renderError }}</p>
        <button 
          @click="testVexChord" 
          class="mt-2 px-2 py-1 bg-blue-500 text-white text-xs rounded hover:bg-blue-600"
        >
          Retry VexChord
        </button>
      </div>
    </div>
    
    <div v-else class="chord-diagram-container">
      <!-- VexChord Container -->
      <div class="p-4 bg-white border border-gray-200 rounded shadow-sm">
        <h4 class="font-medium mb-2 text-center">{{ chordName }}</h4>
        
        <!-- VexChord Diagram Container -->
        <div 
          ref="containerRef"
          class="flex justify-center items-center"
          :style="{ minHeight: `${height}px`, minWidth: `${width}px` }"
        >
          <!-- VexChord will render here -->
        </div>
        
        <!-- Test button -->
        <button 
          @click="testVexChord" 
          class="mt-2 px-2 py-1 bg-blue-500 text-white text-xs rounded hover:bg-blue-600"
        >
          Test VexChord
        </button>
      </div>
      
      <!-- Chord Information -->
      <div class="mt-2 text-center">
        <p class="text-sm font-medium text-gray-700">{{ chordName }}</p>
        <p class="text-xs text-gray-500">{{ chordNotes.join(' - ') }}</p>
        <p class="text-xs text-gray-400">String {{ targetString }}</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.vex-chord-diagram {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.chord-diagram-container {
  display: flex;
  flex-direction: column;
  align-items: center;
}

pre {
  white-space: pre-wrap;
  line-height: 1.2;
}
</style>