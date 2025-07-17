<script setup lang="ts">
import type { 
  ScaleResult, 
  ScaleType, 
  StringCombination,
  DiminishedChordVoicing 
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
const currentScale = ref<ScaleResult | null>(null);
const selectedChordDegree = ref<number | null>(null);
const selectedChordVoicing = ref<DiminishedChordVoicing | null>(null);
const isGeneratingScale = ref(false);
const isGeneratingChord = ref(false);
const scaleError = ref<string | null>(null);
const chordError = ref<string | null>(null);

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

// String combination options
const stringCombinationOptions = STRING_COMBINATIONS.map(combo => ({
  value: combo,
  label: combo.name
}));

// Generate scale when root or scale type changes
const generateScale = async () => {
  isGeneratingScale.value = true;
  scaleError.value = null;
  selectedChordDegree.value = null;
  selectedChordVoicing.value = null;
  
  try {
    const response = await $fetch('/api/diminished-scales/generate', {
      method: 'POST',
      body: {
        root: selectedRoot.value,
        scaleType: selectedScaleType.value,
        stringCombination: selectedStringCombination.value
      }
    });
    
    if (response.success) {
      currentScale.value = response.scale;
    } else {
      scaleError.value = response.error || 'Failed to generate scale';
    }
  } catch (err) {
    scaleError.value = err instanceof Error ? err.message : 'Network error';
  } finally {
    isGeneratingScale.value = false;
  }
};

// Generate chord for selected scale degree
const generateChord = async (scaleDegree: number) => {
  if (!currentScale.value) return;
  
  isGeneratingChord.value = true;
  chordError.value = null;
  selectedChordDegree.value = scaleDegree;
  
  try {
    const response = await $fetch('/api/diminished-scales/chord', {
      method: 'POST',
      body: {
        scale: currentScale.value,
        scaleDegree: scaleDegree,
        stringCombination: selectedStringCombination.value
      }
    });
    
    if (response.success) {
      selectedChordVoicing.value = response.chord;
    } else {
      chordError.value = response.error || 'Failed to generate chord';
    }
  } catch (err) {
    chordError.value = err instanceof Error ? err.message : 'Network error';
  } finally {
    isGeneratingChord.value = false;
  }
};

// Handle root note change
const handleRootChange = () => {
  generateScale();
};

// Handle scale type change
const handleScaleTypeChange = () => {
  generateScale();
};

// Handle string combination change
const handleStringCombinationChange = () => {
  generateScale();
  if (selectedChordDegree.value) {
    generateChord(selectedChordDegree.value);
  }
};

// Initialize with default scale
onMounted(() => {
  generateScale();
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
            <span class="ml-2 text-sm text-gray-500">Diminished Scale System</span>
          </div>
          <div class="text-sm text-gray-500">
            4-Scale Diminished Chord Study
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

            <!-- String Combination Selection -->
            <div class="mb-4">
              <label class="block text-sm font-medium text-gray-700 mb-2">
                String Combination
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

            <!-- Error Display -->
            <div v-if="scaleError" class="mb-4">
              <UAlert
                icon="i-heroicons-exclamation-triangle"
                title="Scale Generation Error"
                :description="scaleError"
                color="error"
              />
            </div>

            <!-- Loading State -->
            <div v-if="isGeneratingScale" class="mb-4">
              <UAlert
                icon="i-heroicons-arrow-path"
                title="Generating"
                description="Building diminished scale..."
                color="info"
              />
            </div>
          </div>
        </div>

        <!-- Middle Column: Scale Display -->
        <div class="lg:col-span-1">
          <div class="bg-white rounded-lg shadow-sm p-6">
            <h2 class="text-lg font-semibold mb-4">Scale Display</h2>
            
            <div v-if="currentScale" class="space-y-4">
              <!-- Scale Name -->
              <div class="text-center">
                <h3 class="text-xl font-semibold text-gray-900">
                  {{ currentScale.scaleName }}
                </h3>
              </div>

              <!-- Scale Notes with Chords -->
              <div class="grid grid-cols-4 gap-2">
                <div
                  v-for="(note, index) in currentScale.notes"
                  :key="index"
                  class="text-center"
                >
                  <!-- Chord Button -->
                  <UButton
                    :variant="selectedChordDegree === index + 1 ? 'solid' : 'outline'"
                    :color="selectedChordDegree === index + 1 ? 'primary' : 'gray'"
                    size="sm"
                    class="w-full mb-2"
                    @click="generateChord(index + 1)"
                  >
                    Chord {{ index + 1 }}
                  </UButton>
                  
                  <!-- Scale Note -->
                  <div class="text-lg font-semibold text-gray-900">
                    {{ note }}
                  </div>
                  
                  <!-- Scale Degree -->
                  <div class="text-sm text-gray-500">
                    {{ index + 1 }}
                  </div>
                </div>
              </div>

              <!-- Scale Information -->
              <div class="mt-6 p-4 bg-gray-50 rounded-lg">
                <div class="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <strong>Primary Chord:</strong><br>
                    {{ currentScale.primaryChord.join(', ') }}
                  </div>
                  <div>
                    <strong>Unrelated Dim:</strong><br>
                    {{ currentScale.unrelatedDim.join(', ') }}
                  </div>
                </div>
              </div>
            </div>

            <div v-else class="text-center py-8 text-gray-500">
              <UIcon name="i-heroicons-musical-note" class="w-12 h-12 mx-auto mb-2" />
              <p>No scale generated yet</p>
            </div>
          </div>
        </div>

        <!-- Right Column: Selected Chord -->
        <div class="lg:col-span-1">
          <div class="bg-white rounded-lg shadow-sm p-6">
            <h2 class="text-lg font-semibold mb-4">Selected Chord</h2>
            
            <div v-if="selectedChordVoicing" class="space-y-4">
              <!-- Chord Information -->
              <div class="text-center">
                <h3 class="text-lg font-semibold text-gray-900">
                  Chord from Scale Degree {{ selectedChordVoicing.chordFromScaleDegree }}
                </h3>
              </div>

              <!-- Chord Notes -->
              <div class="p-4 bg-blue-50 rounded-lg">
                <div class="mb-2">
                  <strong>Notes:</strong> {{ selectedChordVoicing.notes.join(' - ') }}
                </div>
                <div class="mb-2">
                  <strong>String Combination:</strong> {{ selectedChordVoicing.stringCombination.name }}
                </div>
                <div>
                  <strong>Voicing Type:</strong> {{ selectedChordVoicing.voicingType }}
                </div>
              </div>

              <!-- Fret Positions -->
              <div class="p-4 bg-green-50 rounded-lg">
                <h4 class="font-semibold mb-2">Fret Positions</h4>
                <div class="space-y-1">
                  <div
                    v-for="position in selectedChordVoicing.fretPositions"
                    :key="position.string"
                    class="flex justify-between text-sm"
                  >
                    <span>String {{ position.string }}:</span>
                    <span>{{ position.note }} (fret {{ position.fret }})</span>
                  </div>
                </div>
              </div>

              <!-- Placeholder for chord diagram -->
              <div class="p-4 bg-gray-100 rounded-lg text-center">
                <p class="text-gray-600">Guitar Chord Diagram</p>
                <p class="text-sm text-gray-500">VexChord integration coming soon</p>
              </div>
            </div>

            <div v-else-if="chordError" class="mb-4">
              <UAlert
                icon="i-heroicons-exclamation-triangle"
                title="Chord Generation Error"
                :description="chordError"
                color="error"
              />
            </div>

            <div v-else-if="isGeneratingChord" class="mb-4">
              <UAlert
                icon="i-heroicons-arrow-path"
                title="Generating"
                description="Creating chord voicing..."
                color="info"
              />
            </div>

            <div v-else class="text-center py-8 text-gray-500">
              <UIcon name="i-heroicons-cursor-arrow-rays" class="w-12 h-12 mx-auto mb-2" />
              <p>Click a chord button to see the voicing</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Theory Information -->
      <div class="mt-8">
        <div class="bg-white rounded-lg shadow-sm p-6">
          <h3 class="text-lg font-semibold mb-4">Diminished Scale Theory</h3>
          <div class="prose max-w-none">
            <p class="text-gray-600 mb-4">
              This system uses 4 specific diminished scales, each built by interleaving 
              a primary 4-note chord with an unrelated diminished chord using fixed interval patterns.
            </p>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <h4 class="font-semibold mb-2">Scale Types:</h4>
                <ul class="space-y-1 text-gray-600">
                  <li>• Major 6 Diminished: [0, 2, 4, 5, 7, 8, 9, 11]</li>
                  <li>• Dominant 7 Diminished: [0, 2, 4, 5, 7, 8, 10, 11]</li>
                  <li>• Minor 6 Diminished: [0, 2, 3, 5, 7, 8, 9, 11]</li>
                  <li>• Dominant 7♭5 Diminished: [0, 2, 4, 5, 6, 8, 10, 11]</li>
                </ul>
              </div>
              <div>
                <h4 class="font-semibold mb-2">Key Principles:</h4>
                <ul class="space-y-1 text-gray-600">
                  <li>• 8-note scales with specific interval patterns</li>
                  <li>• Primary chord at positions 0, 2, 4, 6</li>
                  <li>• Unrelated dim chord at positions 1, 3, 5, 7</li>
                  <li>• Chords built using note//skip pattern from any degree</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>