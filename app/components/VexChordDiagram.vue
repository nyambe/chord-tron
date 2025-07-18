<script setup lang="ts">

interface Props {
  chordNotes: string[];
  chordName?: string;
  targetString?: number;
  width?: number;
  height?: number;
  harmony?: boolean;
}

interface Emits {
  (e: 'error', error: string): void;
  (e: 'rendered'): void;
}

const props = withDefaults(defineProps<Props>(), {
  chordName: 'Chord',
  targetString: 2,
  width: 200,
  height: 240,
  harmony: false
});

const emit = defineEmits<Emits>();

const containerRef = ref<HTMLDivElement | null>(null);
const isLoading = ref(true);
const renderError = ref<string | null>(null);
const chordData = ref<any>(null);

// Initialize component
onMounted(async () => {
  // Only render if we have chord notes
  if (props.chordNotes && props.chordNotes.length > 0) {
    await renderChordDiagram();
  } else {
    isLoading.value = false;
  }
});

// Watch for prop changes
watch([() => props.chordNotes, () => props.targetString, () => props.chordName, () => props.harmony], async () => {
  await renderChordDiagram();
});

// Render VexChord diagram
const renderChordDiagram = async () => {
  if (props.chordNotes.length === 0) {
    isLoading.value = false;
    return;
  }

  try {
    isLoading.value = true;
    renderError.value = null;

    // Wait for next tick to ensure DOM is ready
    await nextTick();
    
    if (!containerRef.value) {
      throw new Error('Container element not found');
    }

    // Clear previous diagram - use containerRef directly
    containerRef.value.innerHTML = '';
    
    // Get chord data from API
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
    
    // Debug: Log API response for comparison
    console.log('=== VexChordDiagram Debug ===');
    console.log('Input notes:', props.chordNotes);
    console.log('Target string:', props.targetString);
    console.log('API Response:', response.chordData);
    console.log('Chord array:', response.chordData.chord);
    console.log('Position:', response.chordData.position);
    
    // Import VexChords
    const { ChordBox } = await import('vexchords');
    
    // Create unique ID for this component instance
    const diagramId = `chord-diagram-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    // Create container div with unique ID directly in containerRef
    const diagramDiv = document.createElement('div');
    diagramDiv.id = diagramId;
    containerRef.value.appendChild(diagramDiv);
    
    // Create ChordBox instance
    const chord = new ChordBox(`#${diagramId}`, {
      width: props.width,
      height: props.height,
      numStrings: 6,
      numFrets: 5,
      strokeColor: '#333',
      fillColor: '#000',
      fontColor: '#333',
      fontSize: '10px',
     
      // tuning: ['E', 'A', 'D', 'G', 'B', 'E'],
      // position: chordData.value.position || 1
    });
    
    // Draw the chord
    chord.draw({ chord: chordData.value.chord, position: chordData.value.position  },);

    console.log('chordData', chordData.value);
    
    emit('rendered');
    
  } catch (error) {
    console.error('Error rendering VexChord diagram:', error);
    renderError.value = error.message || 'Failed to render chord diagram';
    emit('error', renderError.value);
  } finally {
    isLoading.value = false;
  }
};

// Test VexChord loading
const testVexChord = async () => {
  // Reset error state and show container
  renderError.value = null;
  isLoading.value = true;
  await renderChordDiagram();
};

// Test function to be called from browser console
(window as any).testVexChord = testVexChord;
</script>

<template>
  <div class="vex-chord-diagram">
    <!-- VexChord Container -->
    <div class="p-4 bg-white border border-gray-200 rounded shadow-sm">
      <h4 class="font-medium mb-2 text-center">{{ chordName }}</h4>
      
      <!-- VexChord Diagram Container -->
      <div 
        ref="containerRef"
        class="flex justify-center items-center vex-chord-container"
        :style="{ 
          minHeight: `${height}px`, 
          minWidth: `${width}px`,
          display: (!isLoading && !renderError) ? 'flex' : 'none' 
        }"
      >
        <!-- VexChord will render here -->
      </div>
      
      <!-- Loading State -->
      <div v-if="isLoading" class="flex items-center justify-center" :style="{ height: `${height}px` }">
        <div class="text-center">
          <UIcon name="i-heroicons-arrow-path" class="w-8 h-8 animate-spin mx-auto mb-2" />
          <p class="text-sm text-gray-500">Loading chord diagram...</p>
        </div>
      </div>
      
      <!-- Error State -->
      <div v-else-if="renderError" class="flex items-center justify-center" :style="{ height: `${height}px` }">
        <div class="text-center">
          <UIcon name="i-heroicons-exclamation-triangle" class="w-8 h-8 text-red-500 mx-auto mb-2" />
          <p class="text-sm text-red-500">{{ renderError }}</p>
          <button 
            @click="testVexChord" 
            class="mt-2 px-2 py-1 bg-blue-500 text-white text-xs rounded hover:bg-blue-600"
          >
            Retry VexChord
          </button>
        </div>
      </div>
      
      <!-- Test button -->
      <button 
        @click="testVexChord" 
        class="mt-2 px-2 py-1 bg-blue-500 text-white text-xs rounded hover:bg-blue-600"
      >
        Test VexChord
      </button>
    </div>

    <!-- Debug Info -->
    <div class="mt-2 text-xs text-gray-500">
      <pre>{{ chordNotes }}</pre>
      <div v-if="chordData">
        <p><strong>Position:</strong> {{ chordData.position }}</p>
        <pre>{{ JSON.stringify(chordData.chord, null, 2) }}</pre>
      </div>
    </div>
    
    <!-- Chord Information -->
    <div class="mt-2 text-center">
      <p class="text-sm font-medium text-gray-700">{{ chordName }}</p>
      <p class="text-xs text-gray-500">{{ chordNotes.join(' - ') }}</p>
      <p class="text-xs text-gray-400">String {{ targetString }}</p>
    </div>
  </div>
</template>

<style scoped>
.vex-chord-diagram {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.chord-diagram-container {
  display: flex;
  flex-direction: column;
  align-items: center;
}

pre {
  white-space: pre-wrap;
  line-height: 1.2;
  font-size: 10px;
  background: #f5f5f5;
  padding: 4px;
  border-radius: 4px;
  max-width: 200px;
  overflow-x: auto;
}
</style>