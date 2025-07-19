<script setup lang="ts">
import { INTERVAL_NOTATION } from '~/types/diminished-scales';

interface Props {
  chordNotes: string[];
  chordName?: string;
  targetString?: number;
  width?: number;
  height?: number;
  harmony?: boolean;
  scaleDegree?: number;
  scaleNotes?: string[];
  rootNote?: string;
}

const props = withDefaults(defineProps<Props>(), {
  chordName: 'Chord',
  targetString: 2,
  width: 120,
  height: 160,
  harmony: false,
  scaleDegree: 1
});

interface Emits {
  (e: 'error', error: string): void;
  (e: 'rendered'): void;
}

const emit = defineEmits<Emits>();

const chordData = ref<any>(null);
const isLoading = ref(true);
const renderError = ref<string | null>(null);

// Fetch chord data from API
const fetchChordData = async () => {
  if (props.chordNotes.length === 0) {
    isLoading.value = false;
    return;
  }

  try {
    isLoading.value = true;
    renderError.value = null;

    const response = await $fetch('/api/fretboard/generate-chord', {
      method: 'POST',
      body: {
        notes: props.chordNotes,
        targetString: props.targetString,
        harmony: props.harmony
      }
    });

    if (!response.success) {
      throw new Error(response.error || 'Failed to generate chord');
    }

    chordData.value = response.chordData;
    
    // Debug: Log API response and calculations
    console.log('=== SvgChordDiagram Debug ===');
    console.log('Input notes:', props.chordNotes);
    console.log('Target string:', props.targetString);
    console.log('API Response:', response.chordData);
    console.log('Chord array:', response.chordData.chord);
    console.log('Position:', response.chordData.position);
    
    emit('rendered');
    
  } catch (error) {
    console.error('Error generating chord data:', error);
    renderError.value = error.message || 'Failed to generate chord data';
    emit('error', renderError.value);
  } finally {
    isLoading.value = false;
  }
};

// Watch for prop changes
watch([() => props.chordNotes, () => props.targetString, () => props.harmony], fetchChordData, { immediate: true });

// SVG dimensions and layout
const stringSpacing = (props.width - 40) / 5; // Space between strings
const fretHeight = (props.height - 80) / 5; // Height between frets
const startX = 20;
const startY = 40;

// String tuning labels
const stringTunings = ['E', 'A', 'D', 'G', 'B', 'E']; // 6th to 1st string

// Get color for scale degree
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

// Chromatic notes for interval calculation
const chromaticNotes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

// Convert note name to semitone number
const noteToSemitone = (note: string): number => {
  const cleanNote = note.replace(/\d+$/, ''); // Remove octave
  return chromaticNotes.indexOf(cleanNote);
};

// Calculate interval notation for a note relative to root
const getIntervalForNote = (noteName: string): string => {
  // Use rootNote prop if available, otherwise first note in scaleNotes, otherwise fallback
  const root = props.rootNote || (props.scaleNotes && props.scaleNotes[0]) || 'C';
  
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
</script>

<template>
  <div class="svg-chord-diagram">
    <!-- Loading State -->
    <div v-if="isLoading" class="flex items-center justify-center" :style="{ width: `${width}px`, height: `${height}px` }">
      <UIcon name="i-heroicons-arrow-path" class="w-4 h-4 animate-spin text-gray-400" />
    </div>
    
    <!-- Error State -->
    <div v-else-if="renderError" class="flex flex-col items-center justify-center text-center p-2" :style="{ width: `${width}px`, height: `${height}px` }">
      <UIcon name="i-heroicons-exclamation-triangle" class="w-4 h-4 text-red-500 mb-1" />
      <p class="text-xs text-red-500">Error</p>
    </div>
    
    <!-- SVG Chord Diagram -->
    <div v-else-if="chordData" class="chord-diagram-svg">
      <svg :width="width" :height="height" class="border border-gray-200 rounded bg-white">
        <!-- Title -->
        <text 
          :x="width / 2" 
          y="15" 
          text-anchor="middle" 
          class="text-xs font-semibold fill-gray-700"
        >
          {{ chordName }}
        </text>
        
        <!-- Position marker (if position > 1) -->
        <text 
          v-if="chordData.position > 1"
          :x="startX - 15" 
          :y="startY + fretHeight / 2" 
          text-anchor="middle" 
          class="text-xs font-bold fill-gray-700"
        >
          {{ chordData.position }}
        </text>
        
        <!-- Fret lines (horizontal) -->
        <g v-for="fret in 6" :key="`fret-${fret}`">
          <line 
            :x1="startX" 
            :y1="startY + (fret - 1) * fretHeight" 
            :x2="startX + 5 * stringSpacing" 
            :y2="startY + (fret - 1) * fretHeight" 
            stroke="#333" 
            :stroke-width="fret === 1 ? 3 : 1"
          />
        </g>
        
        <!-- String lines (vertical) -->
        <g v-for="string in 6" :key="`string-${string}`">
          <line 
            :x1="startX + (6 - string) * stringSpacing" 
            :y1="startY" 
            :x2="startX + (6 - string) * stringSpacing" 
            :y2="startY + 5 * fretHeight" 
            stroke="#666" 
            stroke-width="1"
          />
        </g>
        
        <!-- Chord notes and muted strings -->
        <g v-for="(stringData, index) in chordData.chord" :key="`chord-${index}`">
          <g v-if="stringData[1] === 'x'">
            <!-- Muted string (X) -->
            <text 
              :x="startX + (6 - stringData[0]) * stringSpacing" 
              :y="startY - 8" 
              text-anchor="middle" 
              class="text-sm font-bold fill-gray-500"
            >
              ×
            </text>
          </g>
          <g v-else-if="stringData[1] === 0">
            <!-- Open string (O) -->
            <circle 
              :cx="startX + (6 - stringData[0]) * stringSpacing" 
              :cy="startY - 8" 
              r="6" 
              fill="none" 
              stroke="#333" 
              stroke-width="2"
            />
          </g>
          <g v-else>
            <!-- Fretted note -->
            <circle 
              :cx="startX + (6 - stringData[0]) * stringSpacing" 
              :cy="startY + (stringData[1] - 1) * fretHeight + fretHeight / 2" 
              r="8" 
              :fill="getScaleDegreeColor(scaleDegree)"
              stroke="white" 
              stroke-width="2"
            />
            <!-- Interval notation label -->
            <text 
              :x="startX + (6 - stringData[0]) * stringSpacing" 
              :y="startY + (stringData[1] - 1) * fretHeight + fretHeight / 2 + 2" 
              text-anchor="middle" 
              class="text-[10px] font-bold fill-white"
              style="font-family: Arial, sans-serif;"
            >
              {{ getIntervalForNote(stringData[2]) }}
            </text>
          </g>
        </g>
        
        <!-- String names at bottom -->
        <g v-for="(tuning, index) in stringTunings" :key="`tuning-${index}`">
          <text 
            :x="startX + (5 - index) * stringSpacing" 
            :y="height - 10" 
            text-anchor="middle" 
            class="text-xs fill-gray-500"
          >
            {{ tuning }}
          </text>
        </g>
        
        <!-- Scale degree indicator -->
        <text 
          :x="width / 2" 
          :y="height - 25" 
          text-anchor="middle" 
          class="text-xs font-bold"
          :fill="getScaleDegreeColor(scaleDegree)"
        >
          Degree {{ scaleDegree }}
        </text>
      </svg>
      
      <!-- Debug info -->
      <div class="mt-1 text-xs text-gray-400 text-center">
        <div>Position: {{ chordData.position }}</div>
        <div>Notes: {{ chordNotes.join('-') }}</div>
        <div>Chord: {{ JSON.stringify(chordData.chord) }}</div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.svg-chord-diagram {
  display: flex;
  flex-direction: column;
  align-items: center;
}

svg {
  display: block;
}
</style>