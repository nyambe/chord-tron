<script setup lang="ts">
import type { ScaleContext } from '~/types/music'

interface Props {
  modelValue?: string[]
  disabled?: boolean
}

interface Emits {
  (e: 'update:modelValue', value: string[]): void
  (e: 'scaleChange', scaleContext: ScaleContext): void
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: () => [],
  disabled: false
})

const emit = defineEmits<Emits>()

// Reactive scale input
const scaleNotes = ref<string[]>(props.modelValue.length > 0 ? props.modelValue : ['C', 'D', 'E', 'F', 'G', 'A', 'B'])
const scaleName = ref('C Major')
const isProcessing = ref(false)
const error = ref<string | null>(null)

// Available notes for selection
const availableNotes = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']

// Common scale presets
const scalePresets = [
  { name: 'C Major', notes: ['C', 'D', 'E', 'F', 'G', 'A', 'B'] },
  { name: 'C Minor', notes: ['C', 'D', 'Eb', 'F', 'G', 'Ab', 'Bb'] },
  { name: 'C Dorian', notes: ['C', 'D', 'Eb', 'F', 'G', 'A', 'Bb'] },
  { name: 'C Mixolydian', notes: ['C', 'D', 'E', 'F', 'G', 'A', 'Bb'] },
  { name: 'C Lydian', notes: ['C', 'D', 'E', 'Gb', 'G', 'A', 'B'] },
  { name: 'C Harmonic Minor', notes: ['C', 'D', 'Eb', 'F', 'G', 'Ab', 'B'] },
  { name: 'C Melodic Minor', notes: ['C', 'D', 'Eb', 'F', 'G', 'A', 'B'] },
]

// Watch for changes and emit
watch(scaleNotes, (newValue) => {
  emit('update:modelValue', newValue)
  processScale()
}, { deep: true })

// Process scale when it changes
const processScale = async () => {
  if (scaleNotes.value.length === 0) return
  
  isProcessing.value = true
  error.value = null
  
  try {
    const response = await $fetch('/api/scales/process', {
      method: 'POST',
      body: {
        notes: scaleNotes.value,
        scaleName: scaleName.value
      }
    })
    
    if (response.success) {
      emit('scaleChange', response.scaleContext)
    } else {
      error.value = response.error || 'Failed to process scale'
    }
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Network error'
  } finally {
    isProcessing.value = false
  }
}

// Load preset scale
const loadPreset = (preset: { name: string; notes: string[] }) => {
  scaleName.value = preset.name
  scaleNotes.value = [...preset.notes]
}

// Add note to scale
const addNote = (note: string) => {
  if (!scaleNotes.value.includes(note)) {
    scaleNotes.value.push(note)
  }
}

// Remove note from scale
const removeNote = (index: number) => {
  if (scaleNotes.value.length > 1) {
    scaleNotes.value.splice(index, 1)
  }
}

// Initialize processing on mount
onMounted(() => {
  processScale()
})
</script>

<template>
  <div class="p-4 border rounded-lg bg-white">
    <div class="mb-4">
      <label class="block text-sm font-medium text-gray-700 mb-2">
        Scale Name
      </label>
      <UInput
        v-model="scaleName"
        placeholder="Enter scale name"
        :disabled="disabled"
        class="w-full"
      />
    </div>

    <div class="mb-4">
      <label class="block text-sm font-medium text-gray-700 mb-2">
        Scale Presets
      </label>
      <div class="grid grid-cols-2 gap-2">
        <UButton
          v-for="preset in scalePresets"
          :key="preset.name"
          variant="outline"
          size="sm"
          :disabled="disabled"
          @click="loadPreset(preset)"
        >
          {{ preset.name }}
        </UButton>
      </div>
    </div>

    <div class="mb-4">
      <label class="block text-sm font-medium text-gray-700 mb-2">
        Scale Notes
      </label>
      <div class="flex flex-wrap gap-2 mb-2">
        <UBadge
          v-for="(note, index) in scaleNotes"
          :key="index"
          variant="solid"
          class="cursor-pointer"
          @click="removeNote(index)"
        >
          {{ note }}
          <UIcon name="i-heroicons-x-mark-20-solid" class="ml-1 w-3 h-3" />
        </UBadge>
      </div>
      
      <div class="flex flex-wrap gap-1">
        <UButton
          v-for="note in availableNotes"
          :key="note"
          variant="outline"
          size="sm"
          :disabled="disabled || scaleNotes.includes(note)"
          @click="addNote(note)"
        >
          {{ note }}
        </UButton>
      </div>
    </div>

    <div v-if="error" class="mb-4">
      <UAlert
        icon="i-heroicons-exclamation-triangle-20-solid"
        title="Error"
        :description="error"
        color="red"
      />
    </div>

    <div v-if="isProcessing" class="mb-4">
      <UAlert
        icon="i-heroicons-arrow-path-20-solid"
        title="Processing"
        description="Validating scale..."
        color="blue"
      />
    </div>

    <div class="text-sm text-gray-600">
      <p><strong>Notes:</strong> {{ scaleNotes.join(', ') }}</p>
      <p><strong>Length:</strong> {{ scaleNotes.length }} notes</p>
    </div>
  </div>
</template>

