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

// Application state
const selectedRoot = ref<string>('C');
const selectedScaleType = ref<ScaleType>('major6');
const selectedStringCombination = ref<StringCombination>(STRING_COMBINATIONS[0]);
const currentElevator = ref<ElevatorResult | null>(null);
const selectedLevel = ref<number>(0);
const selectedScaleDegree = ref<number | null>(null);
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

// Root note options
const rootOptions = CHROMATIC_NOTES.map(note => ({
  value: note,
  label: note
}));

// Scale type options  
const scaleTypeOptions = Object.entries(SCALE_TYPE_LABELS).map(([value, label]) => ({
  value: value as ScaleType,
  label: label
}));

// String combination options (simplified)
const stringCombinationOptions = STRING_COMBINATIONS.map(combo => ({
  value: combo,
  label: combo.name
}));

// Generate elevator system when root or scale type changes
const generateElevator = async () => {
  isGeneratingElevator.value = true;
  elevatorError.value = null;
  selectedScaleDegree.value = null;
  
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
      selectedScaleDegree.value = 1; // Auto-select scale degree 1
    } else {
      elevatorError.value = response.error || 'Failed to generate elevator system';
    }
  } catch (err) {
    elevatorError.value = err instanceof Error ? err.message : 'Network error';
  } finally {
    isGeneratingElevator.value = false;
  }
};

// Handle root note change
const handleRootChange = () => {
  generateElevator();
};

// Handle scale type change
const handleScaleTypeChange = () => {
  generateElevator();
};

// Handle string combination change
const handleStringCombinationChange = () => {
  generateElevator();
};

// Handle level selection
const handleLevelChange = (level: number) => {
  selectedLevel.value = level;
  selectedScaleDegree.value = 1;
};

// Handle scale degree selection
const handleScaleDegreeSelection = (scaleDegree: number) => {
  selectedScaleDegree.value = scaleDegree;
};

// Get current level data
const currentLevelData = computed(() => {
  if (!currentElevator.value) return null;
  return currentElevator.value.levels[selectedLevel.value];
});

// Get selected scale degree chord
const selectedChordData = computed(() => {
  if (!currentLevelData.value || selectedScaleDegree.value === null) return null;
  
  const index = selectedScaleDegree.value - 1;
  return {
    scaleDegree: selectedScaleDegree.value,
    notes: currentLevelData.value.notes[index],
    intervals: currentLevelData.value.intervals[index],
    intervalNames: currentLevelData.value.intervalNames[index]
  };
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
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <NuxtRouteAnnouncer />
    
    <!-- Header -->
    <header class="bg-white shadow-sm border-b">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center justify-between h-16">
          <div class="flex items-center">
            <h1 class="text-xl font-semibold text-gray-900">Chord-Tron</h1>
            <span class="ml-2 text-sm text-gray-500">Diminished Scale Elevator System</span>
          </div>
          <div class="text-sm text-gray-500">
            Progressive Harmonic Complexity
          </div>
        </div>
      </div>
    </header>

    <!-- Main Content -->
    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        <!-- Left Column: Scale Selection -->
        <div class="lg:col-span-1">
          <div class="bg-white rounded-lg shadow-sm p-6">
            <h2 class="text-lg font-semibold mb-4">Scale Selection</h2>
            
            <!-- Root Note Selection -->
            <div class="mb-4">
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Root Note
              </label>
              <USelect
                v-model="selectedRoot"
                :items="rootOptions"
                @change="handleRootChange"
              />
            </div>

            <!-- Scale Type Selection -->
            <div class="mb-4">
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Scale Type
              </label>
              <USelect
                v-model="selectedScaleType"
                :items="scaleTypeOptions"
                @change="handleScaleTypeChange"
              />
            </div>

            <!-- String Selection -->
            <div class="mb-4">
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Target String
              </label>
              <USelect
                v-model="selectedStringCombination"
                :items="stringCombinationOptions"
                @change="handleStringCombinationChange"
              />
              <p class="text-xs text-gray-500 mt-1">
                {{ selectedStringCombination.description }}
              </p>
            </div>

            <!-- Level Selection -->
            <div class="mb-4">
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Elevator Level
              </label>
              <div class="grid grid-cols-2 gap-2">
                <UButton
                  v-for="levelDef in levelDefinitions"
                  :key="levelDef.level"
                  :variant="selectedLevel === levelDef.level ? 'solid' : 'outline'"
                  :color="selectedLevel === levelDef.level ? levelDef.color : 'neutral'"
                  size="sm"
                  @click="handleLevelChange(levelDef.level)"
                >
                  {{ levelDef.level }}: {{ levelDef.name }}
                </UButton>
              </div>
            </div>

            <!-- Error Display -->
            <div v-if="elevatorError" class="mb-4">
              <UAlert
                icon="i-heroicons-exclamation-triangle"
                title="Elevator Generation Error"
                :description="elevatorError"
                color="error"
              />
            </div>

            <!-- Loading State -->
            <div v-if="isGeneratingElevator" class="mb-4">
              <UAlert
                icon="i-heroicons-arrow-path"
                title="Generating"
                description="Building elevator system..."
                color="info"
              />
            </div>
          </div>
        </div>

        <!-- Middle Column: Scale Display with Level -->
        <div class="lg:col-span-1">
          <div class="bg-white rounded-lg shadow-sm p-6">
            <h2 class="text-lg font-semibold mb-4">Scale & Level Display</h2>
            
            <div v-if="currentElevator" class="space-y-4">
              <!-- Scale Name -->
              <div class="text-center">
                <h3 class="text-xl font-semibold text-gray-900">
                  {{ currentElevator.scaleName }}
                </h3>
                <p class="text-sm text-gray-600 mt-1">
                  Level {{ selectedLevel }}: {{ currentLevelData?.levelName }}
                </p>
              </div>

              <!-- Scale Notes with Intervals -->
              <div class="grid grid-cols-4 gap-2 mb-4">
                <div
                  v-for="(note, index) in currentElevator.scaleNotes"
                  :key="index"
                  class="text-center p-2 border rounded"
                  :class="{ 'bg-blue-50 border-blue-200': selectedScaleDegree === index + 1 }"
                >
                  <!-- Scale Note -->
                  <div class="text-lg font-semibold text-gray-900 mb-1">
                    {{ note }}
                  </div>
                  
                  <!-- Interval Name -->
                  <div class="text-xs text-gray-500 mb-1">
                    {{ currentElevator.scaleIntervalNames[index] }}
                  </div>
                  
                  <!-- Scale Degree -->
                  <div class="text-xs text-gray-400">
                    {{ index + 1 }}
                  </div>
                </div>
              </div>

              <!-- Level Chords -->
              <div v-if="currentLevelData">
                <h4 class="font-semibold mb-3">{{ currentLevelData.levelName }} Chords</h4>
                <div class="grid grid-cols-4 gap-2">
                  <UButton
                    v-for="(chord, index) in currentLevelData.notes"
                    :key="index"
                    :variant="selectedScaleDegree === index + 1 ? 'solid' : 'outline'"
                    :color="selectedScaleDegree === index + 1 ? getLevelColor(selectedLevel) : 'neutral'"
                    size="sm"
                    @click="handleScaleDegreeSelection(index + 1)"
                  >
                    {{ index + 1 }}
                  </UButton>
                </div>
                
                <!-- Level Description -->
                <div class="mt-4 p-3 bg-gray-50 rounded">
                  <p class="text-sm text-gray-600">
                    <strong>Pattern:</strong> {{ currentLevelData.pattern }}
                  </p>
                  <p class="text-sm text-gray-600 mt-1">
                    {{ currentLevelData.description }}
                  </p>
                </div>
              </div>

              <!-- Scale Information -->
              <div class="mt-6 p-4 bg-gray-50 rounded-lg">
                <div class="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <strong>Primary Chord:</strong><br>
                    {{ currentElevator.scaleNotes.filter((_, i) => i % 2 === 0).join(', ') }}
                  </div>
                  <div>
                    <strong>Unrelated Dim:</strong><br>
                    {{ currentElevator.scaleNotes.filter((_, i) => i % 2 === 1).join(', ') }}
                  </div>
                </div>
              </div>
            </div>

            <div v-else class="text-center py-8 text-gray-500">
              <UIcon name="i-heroicons-musical-note" class="w-12 h-12 mx-auto mb-2" />
              <p>No elevator system generated yet</p>
            </div>
          </div>
        </div>

        <!-- Right Column: Selected Chord Analysis -->
        <div class="lg:col-span-1">
          <div class="bg-white rounded-lg shadow-sm p-6">
            <h2 class="text-lg font-semibold mb-4">Chord Analysis</h2>
            
            <div v-if="selectedChordData" class="space-y-4">
              <!-- Chord Information -->
              <div class="text-center">
                <h3 class="text-lg font-semibold text-gray-900">
                  Scale Degree {{ selectedChordData.scaleDegree }} - Level {{ selectedLevel }}
                </h3>
                <UBadge :color="getLevelColor(selectedLevel)" variant="solid" class="mt-2">
                  {{ currentLevelData?.levelName }}
                </UBadge>
              </div>

              <!-- Chord Notes -->
              <div class="p-4 bg-blue-50 rounded-lg">
                <div class="mb-2">
                  <strong>Notes:</strong> {{ selectedChordData.notes }}
                </div>
                <div class="mb-2">
                  <strong>Scale Degrees:</strong> {{ selectedChordData.intervals.map(i => i + 1).join(', ') }}
                </div>
                <div>
                  <strong>Interval Names:</strong> {{ selectedChordData.intervalNames.join(', ') }}
                </div>
              </div>

              <!-- Harmonic Analysis -->
              <div class="p-4 bg-green-50 rounded-lg">
                <h4 class="font-semibold mb-2">Harmonic Analysis</h4>
                <div class="text-sm space-y-1">
                  <div><strong>Level:</strong> {{ selectedLevel }} ({{ currentLevelData?.levelName }})</div>
                  <div><strong>Pattern:</strong> {{ currentLevelData?.pattern }}</div>
                  <div><strong>Construction:</strong> {{ currentLevelData?.description }}</div>
                </div>
              </div>

              <!-- VexChord Guitar Diagram -->
              <div class="p-4 bg-gray-50 rounded-lg">
                <VexChordDiagram
                  :chord-notes="selectedChordData?.notes?.split('-') || []"
                  :chord-name="`${currentLevelData?.levelName} - Degree ${selectedChordData.scaleDegree}`"
                  :target-string="selectedStringCombination.strings[0]"
                  :width="200"
                  :height="240"
                  @error="(error) => console.error('Chord diagram error:', error)"
                  @rendered="() => console.log('Chord diagram rendered')"
                />
              </div>
            </div>

            <div v-else class="text-center py-8 text-gray-500">
              <UIcon name="i-heroicons-cursor-arrow-rays" class="w-12 h-12 mx-auto mb-2" />
              <p>Select a scale degree to see the chord analysis</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Elevator System Theory -->
      <div class="mt-8">
        <div class="bg-white rounded-lg shadow-sm p-6">
          <h3 class="text-lg font-semibold mb-4">Elevator System Theory</h3>
          <div class="prose max-w-none">
            <p class="text-gray-600 mb-4">
              The Elevator System creates 6 levels of progressive harmonic complexity, each building upon the previous level.
              All calculations are scale-relative, using the 8-note diminished scale as the foundation.
            </p>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <h4 class="font-semibold mb-2">Elevator Levels:</h4>
                <ul class="space-y-1 text-gray-600">
                  <li>• Level 0: Single notes from the scale</li>
                  <li>• Level 1: Thirds going down (note + third below)</li>
                  <li>• Level 2: Triads (third of the third going down)</li>
                  <li>• Level 3: Shell chords (1-3-4 voicing)</li>
                  <li>• Level 4: Octave (triad + bass octave)</li>
                  <li>• Level 5: Drop 2 (drop second voice an octave)</li>
                </ul>
              </div>
              <div>
                <h4 class="font-semibold mb-2">Key Principles:</h4>
                <ul class="space-y-1 text-gray-600">
                  <li>• Scale-relative calculations (modulo 8)</li>
                  <li>• Descending thirds movement</li>
                  <li>• Note-skip pattern for finding intervals</li>
                  <li>• Progressive harmonic complexity</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>