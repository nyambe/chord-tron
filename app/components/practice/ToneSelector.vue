<script setup lang="ts">
import type { ToneSelectionMode } from '~/types/metronome'
import { JAZZ_PRESETS, MODAL_PRESETS, CIRCLE_OF_FIFTHS } from '~/types/metronome'
import { getAllNotes } from '~/utils/music-theory'

const {
  state: progressionState,
  addTone,
  removeTone,
  moveTone,
  setToneSequence,
  setToneSelectionMode,
  applyPreset
} = useToneProgression()

const { changeTone } = useDrone()

const allNotes = getAllNotes()

const selectionModeOptions = [
  { value: 'manual' as ToneSelectionMode, label: 'Manual' },
  { value: 'circleOfFifths' as ToneSelectionMode, label: 'Circle of 5ths' },
  { value: 'custom' as ToneSelectionMode, label: 'Custom' }
]

const handleNoteClick = (note: string) => {
  if (progressionState.value.toneSelectionMode === 'manual') {
    if (!progressionState.value.selectedTones.includes(note)) {
      addTone(note)
    }
  }
  // Also set as current drone tone for preview
  changeTone(note)
}

const handleRemoveTone = (index: number) => {
  removeTone(index)
}

const handleMoveToneUp = (index: number) => {
  if (index > 0) {
    moveTone(index, index - 1)
  }
}

const handleMoveToneDown = (index: number) => {
  if (index < progressionState.value.selectedTones.length - 1) {
    moveTone(index, index + 1)
  }
}

const handlePresetSelect = (preset: typeof JAZZ_PRESETS[0]) => {
  applyPreset(preset.tones)
}

const clearSequence = () => {
  setToneSequence([])
}

const loadCircleOfFifths = () => {
  setToneSelectionMode('circleOfFifths')
  setToneSequence([...CIRCLE_OF_FIFTHS])
}
</script>

<template>
  <UCard>
    <template #header>
      <h3 class="text-lg font-semibold">Tone Selection</h3>
    </template>

    <div class="space-y-4">
      <!-- Selection Mode -->
      <div>
        <label class="text-sm font-medium block mb-2">Selection Mode</label>
        <UButtonGroup class="w-full">
          <UButton
            v-for="option in selectionModeOptions"
            :key="option.value"
            :label="option.label"
            :variant="progressionState.toneSelectionMode === option.value ? 'solid' : 'outline'"
            size="xs"
            @click="setToneSelectionMode(option.value)"
          />
        </UButtonGroup>
      </div>

      <!-- Note Selection Grid -->
      <div v-if="progressionState.toneSelectionMode === 'manual'">
        <label class="text-sm font-medium block mb-2">Add Tones</label>
        <div class="grid grid-cols-6 gap-1">
          <UButton
            v-for="note in allNotes"
            :key="note"
            :label="note"
            size="sm"
            :variant="progressionState.selectedTones.includes(note) ? 'solid' : 'outline'"
            :color="progressionState.selectedTones.includes(note) ? 'primary' : 'gray'"
            @click="handleNoteClick(note)"
          />
        </div>
      </div>

      <!-- Preset Selection -->
      <div>
        <label class="text-sm font-medium block mb-2">Presets</label>
        <UAccordion :items="[
          { label: 'Jazz Progressions', slot: 'jazz' },
          { label: 'Modal Drones', slot: 'modal' }
        ]">
          <template #jazz>
            <div class="space-y-1 p-2">
              <UButton
                v-for="preset in JAZZ_PRESETS"
                :key="preset.name"
                :label="`${preset.name} - ${preset.tones.join(', ')}`"
                variant="ghost"
                size="xs"
                class="w-full justify-start"
                @click="handlePresetSelect(preset)"
              />
            </div>
          </template>
          <template #modal>
            <div class="space-y-1 p-2">
              <UButton
                v-for="preset in MODAL_PRESETS"
                :key="preset.name"
                :label="`${preset.name} - ${preset.description}`"
                variant="ghost"
                size="xs"
                class="w-full justify-start"
                @click="handlePresetSelect(preset)"
              />
            </div>
          </template>
        </UAccordion>
      </div>

      <!-- Selected Sequence -->
      <div>
        <div class="flex items-center justify-between mb-2">
          <label class="text-sm font-medium">Selected Sequence</label>
          <div class="flex gap-1">
            <UButton
              icon="i-heroicons-arrow-path"
              size="xs"
              variant="ghost"
              @click="loadCircleOfFifths"
            >
              Circle
            </UButton>
            <UButton
              icon="i-heroicons-trash"
              size="xs"
              variant="ghost"
              color="gray"
              @click="clearSequence"
            >
              Clear
            </UButton>
          </div>
        </div>

        <div class="border rounded-lg p-2 min-h-[100px] max-h-[200px] overflow-y-auto">
          <div v-if="progressionState.selectedTones.length === 0" class="text-center text-gray-400 py-4">
            No tones selected
          </div>
          <div v-else class="space-y-1">
            <div
              v-for="(tone, index) in progressionState.selectedTones"
              :key="`${tone}-${index}`"
              class="flex items-center gap-2 p-2 rounded hover:bg-gray-50"
              :class="{ 'bg-primary-50': progressionState.currentToneIndex === index }"
            >
              <span class="text-xs text-gray-500 w-6">{{ index + 1 }}</span>
              <span class="flex-1 font-medium">{{ tone }}</span>
              <UButtonGroup>
                <UButton
                  icon="i-heroicons-chevron-up"
                  size="xs"
                  variant="ghost"
                  :disabled="index === 0"
                  @click="handleMoveToneUp(index)"
                />
                <UButton
                  icon="i-heroicons-chevron-down"
                  size="xs"
                  variant="ghost"
                  :disabled="index === progressionState.selectedTones.length - 1"
                  @click="handleMoveToneDown(index)"
                />
                <UButton
                  icon="i-heroicons-x-mark"
                  size="xs"
                  variant="ghost"
                  color="red"
                  @click="handleRemoveTone(index)"
                />
              </UButtonGroup>
            </div>
          </div>
        </div>
      </div>

      <!-- Loop Option -->
      <div class="flex items-center justify-between">
        <label class="text-sm font-medium">Sequence Options</label>
        <USwitch
          v-model="progressionState.shouldLoop"
          :label="progressionState.shouldLoop ? 'Loop' : 'Stop after sequence'"
        />
      </div>
    </div>
  </UCard>
</template>