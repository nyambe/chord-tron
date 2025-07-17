<script setup lang="ts">
import type { DiatonicChord, GuitarVoicing } from '~/types/music'
import { ELEVATOR_LEVELS } from '~/types/music'

interface Props {
  chord?: DiatonicChord
  currentLevel?: number
  disabled?: boolean
}

interface Emits {
  (e: 'levelChange', level: number): void
  (e: 'voicingsGenerated', voicings: GuitarVoicing[]): void
}

const props = withDefaults(defineProps<Props>(), {
  currentLevel: 0,
  disabled: false
})

const emit = defineEmits<Emits>()

const selectedLevel = ref(props.currentLevel)
const targetString = ref<number | undefined>(undefined)
const voicingMode = ref<'high' | 'low'>('high')
const isGenerating = ref(false)
const error = ref<string | null>(null)
const generatedVoicings = ref<GuitarVoicing[]>([])

// Watch for level changes
watch(selectedLevel, (newLevel) => {
  emit('levelChange', newLevel)
  generateVoicings()
})

// Watch for prop changes
watch(() => props.currentLevel, (newLevel) => {
  selectedLevel.value = newLevel
})

// Generate voicings for current level
const generateVoicings = async () => {
  if (!props.chord || props.disabled) return
  
  isGenerating.value = true
  error.value = null
  
  try {
    const response = await $fetch('/api/voicings/elevator', {
      method: 'POST',
      body: {
        chord: props.chord,
        level: selectedLevel.value,
        targetString: targetString.value,
        voicingMode: voicingMode.value
      }
    })
    
    if (response.success) {
      generatedVoicings.value = response.voicings
      emit('voicingsGenerated', response.voicings)
    } else {
      error.value = response.error || 'Failed to generate voicings'
    }
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Network error'
  } finally {
    isGenerating.value = false
  }
}

// Handle voicing mode change
const handleVoicingModeChange = () => {
  generateVoicings()
}

// Handle target string change
const handleTargetStringChange = () => {
  generateVoicings()
}

// Helper function to get level color
const getLevelColor = (level: number) => {
  const colors = ['gray', 'blue', 'green', 'purple', 'orange', 'red', 'pink', 'indigo', 'cyan']
  return colors[level] || 'gray'
}

// Auto-generate when chord changes
watch(() => props.chord, () => {
  if (props.chord) {
    generateVoicings()
  }
})
</script>

<template>
  <div class="p-4 border rounded-lg bg-white">
    <div class="mb-4">
      <h3 class="text-lg font-semibold mb-2">Elevator Study System</h3>
      <p class="text-sm text-gray-600">
        Progressive complexity levels for systematic chord-melody practice
      </p>
    </div>

    <!-- Level Selection -->
    <div class="mb-4">
      <label class="block text-sm font-medium text-gray-700 mb-2">
        Select Level
      </label>
      <div class="grid grid-cols-3 gap-2">
        <UButton
          v-for="level in ELEVATOR_LEVELS"
          :key="level.level"
          :variant="selectedLevel === level.level ? 'solid' : 'outline'"
          :color="getLevelColor(level.level)"
          size="sm"
          :disabled="disabled"
          @click="selectedLevel = level.level"
        >
          {{ level.level }}: {{ level.name }}
        </UButton>
      </div>
    </div>

    <!-- Current Level Info -->
    <div v-if="selectedLevel !== undefined" class="mb-4">
      <div class="bg-gray-50 p-3 rounded">
        <div class="mb-2">
          <UBadge :color="getLevelColor(selectedLevel)" variant="solid">
            Level {{ selectedLevel }}
          </UBadge>
          <span class="ml-2 font-medium">{{ ELEVATOR_LEVELS[selectedLevel].name }}</span>
        </div>
        <p class="text-sm text-gray-600 mb-1">
          {{ ELEVATOR_LEVELS[selectedLevel].description }}
        </p>
        <p class="text-xs text-gray-500">
          <strong>Rule:</strong> {{ ELEVATOR_LEVELS[selectedLevel].constructionRule }}
        </p>
      </div>
    </div>

    <!-- Voicing Options -->
    <div class="mb-4">
      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">
            Voicing Mode
          </label>
          <USelect
            v-model="voicingMode"
            :options="[
              { value: 'high', label: 'High (Melody on top)' },
              { value: 'low', label: 'Low (Bass foundation)' }
            ]"
            :disabled="disabled"
            @change="handleVoicingModeChange"
          />
        </div>
        
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">
            Target String (Optional)
          </label>
          <USelect
            v-model="targetString"
            :options="[
              { value: undefined, label: 'Any string' },
              { value: 1, label: '1st string (high E)' },
              { value: 2, label: '2nd string (B)' },
              { value: 3, label: '3rd string (G)' },
              { value: 4, label: '4th string (D)' },
              { value: 5, label: '5th string (A)' },
              { value: 6, label: '6th string (low E)' }
            ]"
            :disabled="disabled"
            @change="handleTargetStringChange"
          />
        </div>
      </div>
    </div>

    <!-- Error Display -->
    <div v-if="error" class="mb-4">
      <UAlert
        icon="i-heroicons-exclamation-triangle-20-solid"
        title="Error"
        :description="error"
        color="red"
      />
    </div>

    <!-- Loading State -->
    <div v-if="isGenerating" class="mb-4">
      <UAlert
        icon="i-heroicons-arrow-path-20-solid"
        title="Generating"
        description="Creating voicings for selected level..."
        color="blue"
      />
    </div>

    <!-- Generated Voicings -->
    <div v-if="generatedVoicings.length > 0" class="mt-4">
      <h4 class="text-md font-semibold mb-3">Generated Voicings</h4>
      <div class="space-y-3">
        <div
          v-for="(voicing, index) in generatedVoicings"
          :key="index"
          class="bg-gray-50 p-3 rounded border"
        >
          <div class="flex items-center justify-between mb-2">
            <div class="flex items-center gap-2">
              <UBadge :color="getLevelColor(voicing.level.level)" variant="solid" size="sm">
                Level {{ voicing.level.level }}
              </UBadge>
              <span class="text-sm font-medium">{{ voicing.level.name }}</span>
            </div>
            <UBadge variant="outline" size="sm">
              {{ voicing.voicingMode }} voicing
            </UBadge>
          </div>
          
          <div class="text-sm space-y-1">
            <div>
              <strong>Notes:</strong> 
              {{ voicing.harmonicObject.notes.map(n => `${n.name}${n.octave || ''}`).join(' - ') }}
            </div>
            <div>
              <strong>Structural Positions:</strong> 
              {{ voicing.harmonicObject.structuralPositions.join(', ') }}
            </div>
            <div>
              <strong>Scale Degrees:</strong> 
              {{ voicing.harmonicObject.scaleDegrees.join(', ') }}
            </div>
            <div>
              <strong>Fret Positions:</strong>
              {{ voicing.fretPositions.map(fp => `${fp.string}:${fp.fret}`).join(', ') }}
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- No Voicings Message -->
    <div v-else-if="!isGenerating && !error" class="text-center py-4 text-gray-500">
      <UIcon name="i-heroicons-musical-note-20-solid" class="w-8 h-8 mx-auto mb-2" />
      <p class="text-sm">{{ chord ? 'No voicings generated yet' : 'Select a chord to generate voicings' }}</p>
    </div>
  </div>
</template>

