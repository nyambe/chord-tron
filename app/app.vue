<script setup lang="ts">
import type { ScaleContext, DiatonicChord, GuitarVoicing } from '~/types/music'

// Application state
const scaleContext = ref<ScaleContext | null>(null)
const currentChord = ref<DiatonicChord | null>(null)
const selectedDegree = ref(1)
const currentLevel = ref(0)
const currentVoicings = ref<GuitarVoicing[]>([])
const isGeneratingChord = ref(false)
const chordError = ref<string | null>(null)

// Handle scale change
const handleScaleChange = (newScaleContext: ScaleContext) => {
  scaleContext.value = newScaleContext
  // Reset chord when scale changes
  currentChord.value = null
  generateChord()
}

// Handle degree change
const handleDegreeChange = (degree: number) => {
  selectedDegree.value = degree
  generateChord()
}

// Generate chord from current scale and degree
const generateChord = async () => {
  if (!scaleContext.value) return
  
  isGeneratingChord.value = true
  chordError.value = null
  
  try {
    const response = await $fetch('/api/chords/generate', {
      method: 'POST',
      body: {
        scale: scaleContext.value.notes.map(n => n.name),
        startingDegree: selectedDegree.value,
        chordLength: 4
      }
    })
    
    if (response.success) {
      currentChord.value = response.chord
    } else {
      chordError.value = response.error || 'Failed to generate chord'
    }
  } catch (err) {
    chordError.value = err instanceof Error ? err.message : 'Network error'
  } finally {
    isGeneratingChord.value = false
  }
}

// Handle level change
const handleLevelChange = (level: number) => {
  currentLevel.value = level
}

// Handle voicings generated
const handleVoicingsGenerated = (voicings: GuitarVoicing[]) => {
  currentVoicings.value = voicings
}

// Generate degree options based on scale
const degreeOptions = computed(() => {
  if (!scaleContext.value) return []
  
  return scaleContext.value.notes.map((note, index) => ({
    value: index + 1,
    label: `${index + 1}: ${note.name}`
  }))
})
</script>

<template>
  <div class="min-h-screen bg-gray-100">
    <NuxtRouteAnnouncer />
    
    <!-- Header -->
    <header class="bg-white shadow-sm border-b">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center justify-between h-16">
          <div class="flex items-center">
            <h1 class="text-xl font-semibold text-gray-900">Chord-Tron</h1>
            <span class="ml-2 text-sm text-gray-500">Diatonic Chord Study System</span>
          </div>
          <div class="text-sm text-gray-500">
            API-First Music Theory Engine
          </div>
        </div>
      </div>
    </header>

    <!-- Main Content -->
    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        <!-- Left Column: Scale Selection -->
        <div class="lg:col-span-1">
          <div class="mb-6">
            <h2 class="text-lg font-semibold mb-4">Scale Selection</h2>
            <ScaleSelector @scale-change="handleScaleChange" />
          </div>
          
          <!-- Starting Degree Selection -->
          <div v-if="scaleContext" class="mb-6">
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Starting Degree
            </label>
            <USelect
              v-model="selectedDegree"
              :options="degreeOptions"
              @change="handleDegreeChange"
            />
          </div>

          <!-- Chord Generation Status -->
          <div v-if="chordError" class="mb-4">
            <UAlert
              icon="i-heroicons-exclamation-triangle-20-solid"
              title="Chord Generation Error"
              :description="chordError"
              color="red"
            />
          </div>

          <div v-if="isGeneratingChord" class="mb-4">
            <UAlert
              icon="i-heroicons-arrow-path-20-solid"
              title="Generating"
              description="Building diatonic chord..."
              color="blue"
            />
          </div>
        </div>

        <!-- Middle Column: Chord Display -->
        <div class="lg:col-span-1">
          <h2 class="text-lg font-semibold mb-4">Chord Analysis</h2>
          <ChordDisplay :chord="currentChord" />
        </div>

        <!-- Right Column: Elevator System -->
        <div class="lg:col-span-1">
          <h2 class="text-lg font-semibold mb-4">Elevator Study System</h2>
          <ElevatorNavigator
            :chord="currentChord"
            :current-level="currentLevel"
            :disabled="!currentChord"
            @level-change="handleLevelChange"
            @voicings-generated="handleVoicingsGenerated"
          />
        </div>
      </div>

      <!-- Full Width: Theory Information -->
      <div class="mt-8">
        <div class="bg-white rounded-lg shadow-sm p-6">
          <h3 class="text-lg font-semibold mb-4">Chord-Tron Theory</h3>
          <div class="prose max-w-none">
            <p class="text-gray-600 mb-4">
              This system constructs chords using a strict "note//skip note" pattern from any scale, 
              creating harmonic objects through structural position relationships rather than traditional intervals.
            </p>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <h4 class="font-semibold mb-2">Key Principles:</h4>
                <ul class="space-y-1 text-gray-600">
                  <li>• Chords built from scale degrees using note//skip pattern</li>
                  <li>• Shell extractions at positions [1,3,4] or [1,2,4]</li>
                  <li>• Structural positions, not traditional intervals</li>
                  <li>• Progressive complexity through elevator levels</li>
                </ul>
              </div>
              <div>
                <h4 class="font-semibold mb-2">Elevator Levels:</h4>
                <ul class="space-y-1 text-gray-600">
                  <li>• Level 0: Single notes</li>
                  <li>• Level 1: Thirds (dyads)</li>
                  <li>• Level 2: Triads</li>
                  <li>• Level 3: Shell voicings</li>
                  <li>• Level 4-8: Advanced voicings</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>
