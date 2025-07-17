<script setup lang="ts">
import type { DiatonicChord, HarmonicObject } from '~/types/music'

interface Props {
  chord?: DiatonicChord
  showDerivedObjects?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  showDerivedObjects: true
})

// Helper function to format note display
const formatNote = (note: { name: string; octave?: number }) => {
  return `${note.name}${note.octave || ''}`
}

// Helper function to format scale degrees
const formatScaleDegrees = (degrees: number[]) => {
  return degrees.map(d => `${d}`).join(', ')
}

// Helper function to format structural positions
const formatStructuralPositions = (positions: number[]) => {
  return positions.map(p => `${p}`).join(', ')
}

// Helper function to get harmonic object type label
const getTypeLabel = (type: string) => {
  const labels: Record<string, string> = {
    'base': 'Base Chord',
    'shell': 'Shell',
    'triad': 'Triad',
    'dyad': 'Dyad'
  }
  return labels[type] || type
}

// Helper function to get type color
const getTypeColor = (type: string) => {
  const colors: Record<string, string> = {
    'base': 'blue',
    'shell': 'green',
    'triad': 'purple',
    'dyad': 'orange'
  }
  return colors[type] || 'gray'
}
</script>

<template>
  <div v-if="chord" class="p-4 border rounded-lg bg-white">
    <div class="mb-6">
      <h3 class="text-lg font-semibold mb-2">
        Base Chord from Scale Degree {{ chord.startingDegree }}
      </h3>
      
      <div class="bg-blue-50 p-4 rounded-lg">
        <div class="mb-2">
          <span class="font-medium">Notes:</span>
          <span class="ml-2">{{ chord.baseNotes.map(formatNote).join(' - ') }}</span>
        </div>
        
        <div class="mb-2">
          <span class="font-medium">Scale Degrees:</span>
          <span class="ml-2">{{ formatScaleDegrees(chord.scaleDegrees) }}</span>
        </div>
        
        <div class="mb-2">
          <span class="font-medium">Construction:</span>
          <span class="ml-2">Note//Skip pattern from degree {{ chord.startingDegree }}</span>
        </div>
        
        <div>
          <span class="font-medium">Scale:</span>
          <span class="ml-2">{{ chord.scaleContext.notes.map(formatNote).join(', ') }}</span>
        </div>
      </div>
    </div>

    <div v-if="showDerivedObjects" class="derived-objects">
      <h4 class="text-md font-semibold mb-4">Derived Harmonic Objects</h4>
      
      <!-- Shells -->
      <div v-if="chord.derivedObjects.shells.length > 0" class="mb-4">
        <h5 class="text-sm font-medium mb-2 text-green-700">Shell Voicings</h5>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-2">
          <div
            v-for="(shell, index) in chord.derivedObjects.shells"
            :key="`shell-${index}`"
            class="bg-green-50 p-3 rounded"
          >
            <div class="flex items-center justify-between mb-1">
              <UBadge :color="getTypeColor(shell.type)" variant="solid" size="sm">
                {{ getTypeLabel(shell.type) }}
              </UBadge>
              <span class="text-xs text-gray-500">Inversion {{ shell.inversion }}</span>
            </div>
            <div class="text-sm">
              <div><strong>Notes:</strong> {{ shell.notes.map(formatNote).join(' - ') }}</div>
              <div><strong>Positions:</strong> {{ formatStructuralPositions(shell.structuralPositions) }}</div>
              <div><strong>Scale Degrees:</strong> {{ formatScaleDegrees(shell.scaleDegrees) }}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Triads -->
      <div v-if="chord.derivedObjects.triads.length > 0" class="mb-4">
        <h5 class="text-sm font-medium mb-2 text-purple-700">Triad Voicings</h5>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-2">
          <div
            v-for="(triad, index) in chord.derivedObjects.triads"
            :key="`triad-${index}`"
            class="bg-purple-50 p-3 rounded"
          >
            <div class="flex items-center justify-between mb-1">
              <UBadge :color="getTypeColor(triad.type)" variant="solid" size="sm">
                {{ getTypeLabel(triad.type) }}
              </UBadge>
              <span class="text-xs text-gray-500">Inversion {{ triad.inversion }}</span>
            </div>
            <div class="text-sm">
              <div><strong>Notes:</strong> {{ triad.notes.map(formatNote).join(' - ') }}</div>
              <div><strong>Positions:</strong> {{ formatStructuralPositions(triad.structuralPositions) }}</div>
              <div><strong>Scale Degrees:</strong> {{ formatScaleDegrees(triad.scaleDegrees) }}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Dyads -->
      <div v-if="chord.derivedObjects.dyads.length > 0" class="mb-4">
        <h5 class="text-sm font-medium mb-2 text-orange-700">Dyad Voicings</h5>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-2">
          <div
            v-for="(dyad, index) in chord.derivedObjects.dyads"
            :key="`dyad-${index}`"
            class="bg-orange-50 p-3 rounded"
          >
            <div class="flex items-center justify-between mb-1">
              <UBadge :color="getTypeColor(dyad.type)" variant="solid" size="sm">
                {{ getTypeLabel(dyad.type) }}
              </UBadge>
              <span class="text-xs text-gray-500">Inversion {{ dyad.inversion }}</span>
            </div>
            <div class="text-sm">
              <div><strong>Notes:</strong> {{ dyad.notes.map(formatNote).join(' - ') }}</div>
              <div><strong>Positions:</strong> {{ formatStructuralPositions(dyad.structuralPositions) }}</div>
              <div><strong>Scale Degrees:</strong> {{ formatScaleDegrees(dyad.scaleDegrees) }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  
  <div v-else class="p-4 border rounded-lg bg-gray-50">
    <div class="text-center py-8 text-gray-500">
      <UIcon name="i-heroicons-musical-note-20-solid" class="w-12 h-12 mx-auto mb-2" />
      <p>No chord generated yet</p>
      <p class="text-sm">Select a scale and starting degree to generate a chord</p>
    </div>
  </div>
</template>

