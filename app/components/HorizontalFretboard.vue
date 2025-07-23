<script setup lang="ts">
import { INTERVAL_NOTATION } from '~/types/diminished-scales';

interface Props {
  scaleNotes: string[];
  scaleName: string;
  targetString: number;
  stringDescription: string;
  rootNote?: string;
}

const props = defineProps<Props>();

// Guitar string tunings (open notes)
const stringTunings = {
  1: 'E4', // High E
  2: 'B3', // B string  
  3: 'G3', // G string
  4: 'D3', // D string
  5: 'A2', // A string
  6: 'E2'  // Low E
};

// Chromatic notes for fret calculation
const chromaticNotes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

// Calculate fret positions for scale notes on the selected string
const fretPositions = computed(() => {
  const tuning = stringTunings[props.targetString as keyof typeof stringTunings];
  const tuningNote = tuning.replace(/\d+$/, ''); // Remove octave number
  const tuningIndex = chromaticNotes.indexOf(tuningNote);
  
  const positions: Array<{ fret: number; note: string; scaleDegree: number }> = [];
  
  // Check frets 0-24 for scale notes
  for (let fret = 0; fret <= 24; fret++) {
    const noteIndex = (tuningIndex + fret) % 12;
    const currentNote = chromaticNotes[noteIndex];
    
    // Check if this note is in our scale
    const scaleDegree = props.scaleNotes.findIndex(scaleNote => 
      scaleNote.replace(/\d+$/, '') === currentNote
    );
    
    if (scaleDegree !== -1) {
      positions.push({
        fret,
        note: currentNote,
        scaleDegree: scaleDegree + 1 // Convert to 1-based
      });
    }
  }
  
  return positions;
});

// SVG dimensions and spacing - responsive
const fretboardHeight = 160; // Increased height to prevent content truncation
const startX = 60;
const stringY = fretboardHeight / 2;

// Calculate responsive width based on container
const fretboardWidth = computed(() => {
  // Use reactive windowWidth for better responsiveness
  const screenWidth = windowWidth.value;
  if (screenWidth < 640) return Math.max(800, screenWidth - 20); // Mobile - ensure enough space for content
  if (screenWidth < 1024) return Math.max(900, screenWidth * 0.95); // Tablet
  return Math.min(1200, screenWidth * 0.95); // Desktop - wider for better content visibility
});

const endX = computed(() => fretboardWidth.value - 60);
const fretSpacing = computed(() => (endX.value - startX) / 24); // 24 frets

// Colors for different scale degrees
const getScaleDegreeColor = (degree: number) => {
  const colors = [
    '#ef4444', // 1 - red
    '#f97316', // 2 - orange  
    '#eab308', // 3 - yellow
    '#22c55e', // 4 - green
    '#3b82f6', // 5 - blue
    '#8b5cf6', // 6 - violet
    '#ec4899', // 7 - pink
    '#06b6d4'  // 8 - cyan
  ];
  return colors[(degree - 1) % 8];
};

// Convert note name to semitone number
const noteToSemitone = (note: string): number => {
  const cleanNote = note.replace(/\d+$/, ''); // Remove octave
  return chromaticNotes.indexOf(cleanNote);
};

// Calculate interval notation for a note relative to root
const getIntervalForNote = (noteName: string): string => {
  // Use rootNote prop if available, otherwise first note in scaleNotes, otherwise fallback
  const root = props.rootNote || (props.scaleNotes && props.scaleNotes.length > 0 ? props.scaleNotes[0] : null) || 'C';
  
  const noteClean = noteName.replace(/\d+$/, ''); // Remove octave
  const rootSemitone = noteToSemitone(root);
  const noteSemitone = noteToSemitone(noteClean);
  
  if (rootSemitone === -1 || noteSemitone === -1) {
    return noteName; // Fallback if note not found
  }
  
  // Calculate semitone distance (handle wrapping)
  const interval = (noteSemitone - rootSemitone + 12) % 12;
  
  // Return interval notation
  return INTERVAL_NOTATION[interval as keyof typeof INTERVAL_NOTATION] || '?';
};

// Handle window resize for responsive fretboard
const windowWidth = ref(800);

const updateWindowWidth = () => {
  if (typeof window !== 'undefined') {
    windowWidth.value = window.innerWidth;
  }
};

onMounted(() => {
  updateWindowWidth();
  if (typeof window !== 'undefined') {
    window.addEventListener('resize', updateWindowWidth);
  }
});

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('resize', updateWindowWidth);
  }
});
</script>

<template>
  <div class="horizontal-fretboard w-full">
    <div class="mb-4">
      <h3 class="text-lg font-semibold">{{ scaleName }} on {{ stringDescription }}</h3>
      <p class="text-sm text-gray-600">Scale degrees and fret positions</p>
    </div>
    
    <div class="fretboard-container bg-amber-50 rounded-lg p-4 overflow-x-auto w-full">
      <svg :width="fretboardWidth" :height="fretboardHeight" :viewBox="`0 0 ${fretboardWidth} ${fretboardHeight}`" class="w-full h-auto max-w-full">
        <!-- Fretboard background -->
        <rect 
          :x="startX" 
          :y="stringY - 15" 
          :width="endX - startX" 
          height="30" 
          fill="white" 
          stroke="#d1d5db"
          stroke-width="2"
          rx="4"
        />
        
        <!-- Main string line -->
        <line 
          :x1="startX" 
          :y1="stringY" 
          :x2="endX" 
          :y2="stringY" 
          stroke="#333" 
          stroke-width="3"
        />
        
        <!-- Fret markers (every 5th fret) -->
        <g v-for="fret in [0, 5, 10, 15, 20]" :key="`fret-${fret}`">
          <line 
            :x1="startX + fret * fretSpacing" 
            :y1="stringY - 20" 
            :x2="startX + fret * fretSpacing" 
            :y2="stringY + 20" 
            stroke="#333" 
            stroke-width="3"
          />
          <text 
            :x="startX + fret * fretSpacing" 
            :y="stringY + 80" 
            text-anchor="middle" 
            class="text-xs fill-gray-600"
          >
            {{ fret }}
          </text>
        </g>
        
        <!-- Minor fret markers (light) -->
        <g v-for="fret in [1, 2, 3, 4, 6, 7, 8, 9, 11, 12, 13, 14, 16, 17, 18, 19, 21, 22, 23, 24]" :key="`minor-fret-${fret}`">
          <line 
            :x1="startX + fret * fretSpacing" 
            :y1="stringY - 10" 
            :x2="startX + fret * fretSpacing" 
            :y2="stringY + 10" 
            stroke="#666" 
            stroke-width="2"
          />
        </g>
        
        <!-- Scale note positions -->
        <g v-for="pos in fretPositions" :key="`note-${pos.fret}`">
          <!-- Note dot (colored circle without text) -->
          <circle 
            :cx="startX + pos.fret * fretSpacing" 
            :cy="stringY" 
            r="8" 
            :fill="getScaleDegreeColor(pos.scaleDegree)"
            stroke="white" 
            stroke-width="2"
          />
          
          <!-- Note name below fret -->
          <text 
            :x="startX + pos.fret * fretSpacing" 
            :y="stringY + 50" 
            text-anchor="middle" 
            class="text-xs font-bold"
            :fill="getScaleDegreeColor(pos.scaleDegree)"
          >
            {{ pos.note }}
          </text>
          
          <!-- Interval notation below note name -->
          <text 
            :x="startX + pos.fret * fretSpacing" 
            :y="stringY + 65" 
            text-anchor="middle" 
            class="text-xs font-semibold text-gray-600"
          >
            {{ getIntervalForNote(pos.note) }}
          </text>
        </g>
        
        <!-- String name label -->
        <text 
          :x="startX - 30" 
          :y="stringY + 4" 
          text-anchor="middle" 
          class="text-sm font-bold fill-gray-700"
        >
          {{ stringDescription.split(' ')[1] }}
        </text>
        
        <!-- Tuning note label -->
        <text 
          :x="startX - 30" 
          :y="stringY - 10" 
          text-anchor="middle" 
          class="text-xs fill-gray-500"
        >
          {{ stringTunings[targetString as keyof typeof stringTunings].replace(/\d+$/, '') }}
        </text>
      </svg>
    </div>
    
    <!-- Legend -->
    <div class="mt-4 flex flex-wrap gap-2 text-xs">
      <div class="flex items-center space-x-1">
        <div class="w-3 h-3 rounded-full bg-gray-400"></div>
        <span>Scale Notes</span>
      </div>
      <div class="flex items-center space-x-1">
        <div class="w-3 h-3 rounded-full bg-red-500"></div>
        <span>Degree 1 (Root)</span>
      </div>
      <div class="flex items-center space-x-1">
        <div class="w-3 h-3 rounded-full bg-green-500"></div>
        <span>Degree 4</span>
      </div>
      <div class="flex items-center space-x-1">
        <div class="w-3 h-3 rounded-full bg-blue-500"></div>
        <span>Degree 5</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.horizontal-fretboard {
  font-family: system-ui, sans-serif;
}

.fretboard-container {
  border: 2px solid #d1d5db;
  width: 100%;
}

svg {
  display: block;
  max-width: 100%;
  height: auto;
  width: 100%;
}

.horizontal-fretboard {
  width: 100%;
}
</style>