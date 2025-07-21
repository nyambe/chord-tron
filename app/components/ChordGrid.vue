<script setup lang="ts">
import type { ElevatorLevel, StringCombination } from '~/types/diminished-scales';

interface Props {
  levelData: ElevatorLevel;
  stringCombination: StringCombination;
  scaleName: string;
  scaleNotes?: string[];
  rootNote?: string;
}

const props = defineProps<Props>();

// Get chord data for each scale degree
const getChordNotes = (index: number): string[] => {
  const notesString = props.levelData.notes[index];
  if (!notesString) return [];
  
  // Split by dash and clean up any annotations like "(low)"
  return notesString.split('-').map(note => note.replace(/\([^)]*\)/g, '').trim());
};

// Get chord name for each scale degree
const getChordName = (scaleDegree: number): string => {
  return `${props.levelData.levelName} ${scaleDegree}`;
};

// Get formatted chord notes with letters in parentheses
const getFormattedChordNotes = (index: number): string => {
  const notes = getChordNotes(index);
  if (notes.length === 0) return '';
  
  // Extract just the note letters (remove octave numbers)
  const noteLetters = notes.map(note => note.replace(/\d+$/, ''));
  
  // Format as: interval-interval (N-N-N)
  return `${notes.join('-')} (${noteLetters.join('-')})`;
};

// Colors for scale degrees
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
</script>

<template>
  <div class="chord-grid">
    <div class="mb-4">
      <h3 class="text-lg font-semibold">
        {{ levelData.levelName }} Chords - {{ scaleName }}
      </h3>
      <p class="text-sm text-gray-600">{{ levelData.description }}</p>
      <p class="text-xs text-gray-500 mt-1">
        <strong>Pattern:</strong> {{ levelData.pattern }}
      </p>
    </div>
    
    <!-- Grid of chord diagrams -->
    <div class="grid grid-cols-4 gap-4 mb-6">
      <div 
        v-for="scaleDegree in 8" 
        :key="`degree-${scaleDegree}`"
        class="chord-grid-item"
      >
        <!-- Scale degree header -->
        <div class="text-center mb-2">
          <div 
            class="inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold text-white mb-1"
            :style="{ backgroundColor: getScaleDegreeColor(scaleDegree) }"
          >
            {{ scaleDegree }}
          </div>
          <div class="text-xs text-gray-600">
            {{ getFormattedChordNotes(scaleDegree - 1) }}
          </div>
        </div>
        
        <!-- Chord diagram -->
        <SvgChordDiagram
          :chord-notes="getChordNotes(scaleDegree - 1)"
          :chord-name="getChordName(scaleDegree)"
          :target-string="stringCombination.strings[0]"
          :scale-degree="scaleDegree"
          :scale-notes="scaleNotes"
          :root-note="rootNote"
          :width="120"
          :height="160"
          @error="(error) => console.warn(`Chord ${scaleDegree} error:`, error)"
        />
      </div>
    </div>
    
    <!-- Level information -->
    <div class="bg-gray-50 rounded-lg p-4">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
        <div>
          <h4 class="font-semibold mb-2">{{ levelData.levelName }}</h4>
          <p class="text-gray-600">{{ levelData.description }}</p>
        </div>
        <div>
          <h4 class="font-semibold mb-2">Construction Pattern:</h4>
          <p class="text-gray-600">{{ levelData.pattern }}</p>
        </div>
      </div>
      
      <!-- Interval names for each scale degree -->
      <div class="mt-4">
        <h4 class="font-semibold mb-2 text-sm">Interval Names (relative to scale root):</h4>
        <div class="grid grid-cols-4 gap-2 text-xs">
          <div 
            v-for="scaleDegree in 8" 
            :key="`intervals-${scaleDegree}`"
            class="text-center p-2 rounded"
            :style="{ backgroundColor: getScaleDegreeColor(scaleDegree) + '20', borderColor: getScaleDegreeColor(scaleDegree) }"
          >
            <div class="font-semibold mb-1">Degree {{ scaleDegree }}</div>
            <div class="space-y-1">
              <div 
                v-for="(intervalName, index) in levelData.intervalNames[scaleDegree - 1]" 
                :key="index"
                class="text-gray-700"
              >
                {{ intervalName.replace('(low)', '↓') }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.chord-grid-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0.5rem;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  background: white;
  transition: all 0.2s ease;
}

.chord-grid-item:hover {
  border-color: #d1d5db;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.grid {
  gap: 1rem;
}

@media (max-width: 768px) {
  .grid-cols-4 {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>