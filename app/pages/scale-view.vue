<script setup lang="ts">
import type { 
  ScaleType, 
  StringCombination,
  ElevatorResult,
  ElevatorLevel
} from '~/types/diminished-scales';

import { 
  CHROMATIC_NOTES, 
  SCALE_TYPE_LABELS, 
  STRING_COMBINATIONS 
} from '~/types/diminished-scales';

// Page meta
definePageMeta({
  title: 'Scale View - Chord-Tron'
});

// Application state - defaults: String 2, Level 3 (Shells)
const selectedRoot = ref<string>('C');
const selectedScaleType = ref<ScaleType>('major6');
const selectedStringCombination = ref<StringCombination>(STRING_COMBINATIONS[1]!); // String 2 (B string)
const selectedLevel = ref<number>(3); // Level 3 (Shells)
const currentElevator = ref<ElevatorResult | null>(null);
const isGeneratingElevator = ref(false);
const elevatorError = ref<string | null>(null);

// Level definitions
const levelDefinitions = [
  { level: 0, name: 'Single Note', color: 'neutral' },
  { level: 1, name: 'Thirds', color: 'primary' },
  { level: 2, name: 'Triads', color: 'success' },
  { level: 3, name: 'Shells', color: 'secondary' },
  { level: 4, name: 'Octave', color: 'warning' },
  { level: 5, name: 'Drop 2', color: 'error' }
];

// Options for dropdowns
const rootOptions = CHROMATIC_NOTES.map(note => ({
  value: note,
  label: note
}));

const scaleTypeOptions = Object.entries(SCALE_TYPE_LABELS).map(([value, label]) => ({
  value: value as ScaleType,
  label: label
}));

const stringCombinationOptions = STRING_COMBINATIONS.map(combo => ({
  value: combo.id,
  label: combo.name
}));

// Generate elevator system
const generateElevator = async () => {
  isGeneratingElevator.value = true;
  elevatorError.value = null;
  
  try {
    const response = await $fetch('/api/diminished-scales/elevator', {
      method: 'POST',
      body: {
        root: selectedRoot.value,
        scaleType: selectedScaleType.value,
        targetString: selectedStringCombination.value.strings[0]
      }
    });
    
    if (response.success) {
      currentElevator.value = response.elevator;
    } else {
      elevatorError.value = response.error || 'Failed to generate elevator system';
    }
  } catch (err) {
    elevatorError.value = err instanceof Error ? err.message : 'Network error';
  } finally {
    isGeneratingElevator.value = false;
  }
};

// Event handlers
const handleRootChange = () => generateElevator();
const handleScaleTypeChange = () => generateElevator();
const handleStringCombinationChange = (value: string) => {
  const combo = STRING_COMBINATIONS.find(c => c.id === value);
  if (combo) {
    selectedStringCombination.value = combo;
    generateElevator();
  }
};
const handleLevelChange = (level: number) => {
  selectedLevel.value = level;
};

// Get current level data
const currentLevelData = computed(() => {
  if (!currentElevator.value) return null;
  return currentElevator.value.levels[selectedLevel.value];
});

// Get level color
const getLevelColor = (level: number) => {
  const levelDef = levelDefinitions.find(l => l.level === level);
  return levelDef ? levelDef.color : 'neutral';
};

// Initialize with default scale
onMounted(() => {
  generateElevator();
});

// Helper functions for mobile note display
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

const getIntervalForNote = (noteName: string, rootNote?: string): string => {
  const INTERVAL_NOTATION = {
    0: 'R',    // Root
    1: 'm2',   // Minor 2nd  
    2: '2',    // Major 2nd
    3: 'm3',   // Minor 3rd
    4: '3',    // Major 3rd
    5: '4',    // Perfect 4th
    6: 'b5',   // Tritone
    7: '5',    // Perfect 5th
    8: 'b6',   // Minor 6th
    9: '6',    // Major 6th
    10: 'b7',  // Minor 7th
    11: '7'    // Major 7th
  };

  const chromaticNotes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const root = rootNote || selectedRoot.value;
  
  const noteClean = noteName.replace(/\d+$/, ''); // Remove octave
  const rootSemitone = chromaticNotes.indexOf(root);
  const noteSemitone = chromaticNotes.indexOf(noteClean);
  
  if (rootSemitone === -1 || noteSemitone === -1) {
    return noteClean; // Fallback if note not found
  }
  
  // Calculate semitone distance (handle wrapping)
  const interval = (noteSemitone - rootSemitone + 12) % 12;
  
  // Return interval notation
  return INTERVAL_NOTATION[interval as keyof typeof INTERVAL_NOTATION] || '?';
};
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <NuxtRouteAnnouncer />
    
    <!-- Header -->
    <header class="bg-white shadow-sm border-b">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center justify-between h-16">
          <div class="flex items-center space-x-4">
            <NuxtLink to="/" class="text-blue-600 hover:text-blue-800">
              <UIcon name="i-heroicons-arrow-left" class="w-5 h-5" />
            </NuxtLink>
            <h1 class="text-xl font-semibold text-gray-900">Scale View</h1>
            <span class="text-sm text-gray-500">Complete Scale & Chord Visualization</span>
          </div>
          <div class="text-sm text-gray-500">
            Chord-Melody Study
          </div>
        </div>
      </div>
    </header>

    <!-- Main Content -->
    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

      <!-- Scale Display -->
      <div v-if="currentElevator" class="space-y-8">
        
        <!-- Scale Info -->
        <div class="text-center">
          <h2 class="text-2xl font-bold text-gray-900">{{ currentElevator.scaleName }}</h2>
          <p class="text-lg text-gray-600 mt-1">
            {{ currentLevelData?.levelName }} - {{ selectedStringCombination.name }}
          </p>
        </div>

        <!-- Horizontal Fretboard - Hidden on Mobile -->
        <div class="hidden md:block bg-white rounded-lg shadow-sm p-6">
          <HorizontalFretboard
            :scale-notes="currentElevator.scaleNotes"
            :scale-name="currentElevator.scaleName"
            :target-string="selectedStringCombination.strings[0]!"
            :string-description="selectedStringCombination.description"
            :root-note="currentElevator.rootNote"
          />
        </div>

        <!-- Mobile: Simple note list with notation -->
        <div class="md:hidden bg-white rounded-lg shadow-sm p-6">
          <div class="mb-4">
            <h3 class="text-lg font-semibold">{{ currentElevator.scaleName }} on {{ selectedStringCombination.description }}</h3>
            <p class="text-sm text-gray-600">Scale notes and intervals</p>
          </div>
          
          <div class="mobile-scale-notes bg-amber-50 rounded-lg p-4 w-full">
            <div class="text-center mb-4">
              <p class="text-sm font-medium text-gray-700">Scale Notes & Intervals</p>
              <p class="text-xs text-gray-500">{{ selectedStringCombination.description }}</p>
            </div>
            
            <div class="grid grid-cols-3 gap-3">
              <div 
                v-for="(note, index) in currentElevator.scaleNotes" 
                :key="`mobile-note-${index}`"
                class="text-center p-3 bg-white rounded-lg shadow-sm border"
              >
                <div class="mb-2">
                  <div 
                    class="inline-flex items-center justify-center w-8 h-8 rounded-full text-white text-sm font-bold mb-1"
                    :style="{ backgroundColor: getScaleDegreeColor(index + 1) }"
                  >
                    {{ index + 1 }}
                  </div>
                </div>
                <div class="text-sm font-bold text-gray-800">{{ note.replace(/\d+$/, '') }}</div>
                <div class="text-xs text-gray-600">{{ getIntervalForNote(note, currentElevator.rootNote) }}</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Scale Configuration Panel -->
        <div class="bg-white rounded-lg shadow-sm p-6">
          <h2 class="text-lg font-semibold mb-4">Scale Configuration</h2>
          
          <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
            <!-- Root Note -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Root Note</label>
              <USelect
                v-model="selectedRoot"
                :items="rootOptions"
                @change="handleRootChange"
              />
            </div>

            <!-- Scale Type -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Scale Type</label>
              <USelect
                v-model="selectedScaleType"
                :items="scaleTypeOptions"
                @change="handleScaleTypeChange"
              />
            </div>

            <!-- Target String -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Target String</label>
              <USelect
                :model-value="selectedStringCombination.id"
                :items="stringCombinationOptions"
                @update:model-value="handleStringCombinationChange"
              />
              <p class="text-xs text-gray-500 mt-1">{{ selectedStringCombination.description }}</p>
            </div>

            <!-- Level Selection -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Chord Level</label>
              <div class="grid grid-cols-3 gap-1">
                <UButton
                  v-for="levelDef in levelDefinitions"
                  :key="levelDef.level"
                  :variant="selectedLevel === levelDef.level ? 'solid' : 'outline'"
                  :color="selectedLevel === levelDef.level ? (levelDef.color as any) : 'neutral'"
                  size="xs"
                  @click="handleLevelChange(levelDef.level)"
                >
                  {{ levelDef.name }}
                </UButton>
              </div>
              <p class="text-xs text-gray-500 mt-1">
                {{ levelDefinitions.find(l => l.level === selectedLevel)?.name }}
              </p>
            </div>
          </div>

          <!-- Loading/Error States -->
          <div v-if="isGeneratingElevator" class="mt-4">
            <UAlert
              icon="i-heroicons-arrow-path"
              title="Generating"
              description="Building scale system..."
              color="info"
            />
          </div>

          <div v-if="elevatorError" class="mt-4">
            <UAlert
              icon="i-heroicons-exclamation-triangle"
              title="Generation Error"
              :description="elevatorError"
              color="error"
            />
          </div>
        </div>

        <!-- Chord Grid -->
        <div class="bg-white rounded-lg shadow-sm p-6" v-if="currentLevelData">
          <ChordGrid
            :level-data="currentLevelData"
            :string-combination="selectedStringCombination"
            :scale-name="currentElevator.scaleName"
            :scale-notes="currentElevator.scaleNotes"
            :root-note="currentElevator.rootNote"
          />
        </div>

      </div>

      <!-- No Data State -->
      <div v-else class="text-center py-12">
        <UIcon name="i-heroicons-musical-note" class="w-12 h-12 mx-auto mb-4 text-gray-400" />
        <p class="text-gray-500">Select scale parameters to view visualization</p>
      </div>

    </main>
  </div>
</template>