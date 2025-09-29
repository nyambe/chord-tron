<script setup>
// Global app setup
useHead({
  title: 'Chord-Tron - Diminished Scale System',
  meta: [
    { name: 'description', content: 'Advanced chord-melody study system using diminished scales and progressive harmonic complexity' }
  ]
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
            <NuxtLink to="/" class="flex items-center">
              <h1 class="text-xl font-semibold text-gray-900">Chord-Tron</h1>
              <span class="ml-2 text-sm text-gray-500">Diminished Scale System</span>
            </NuxtLink>
          </div>
          <div class="flex items-center space-x-4">
            <nav class="flex space-x-2">
              <NuxtLink
                to="/"
                class="text-sm px-3 py-1 rounded transition-colors"
                :class="$route.path === '/' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:text-gray-900'"
              >
                Elevator
              </NuxtLink>
              <NuxtLink
                to="/scale-view"
                class="text-sm px-3 py-1 rounded transition-colors"
                :class="$route.path === '/scale-view' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:text-gray-900'"
              >
                Scale View
              </NuxtLink>
              <NuxtLink
                to="/practice/drone-metronome"
                class="text-sm px-3 py-1 rounded transition-colors"
                :class="$route.path === '/practice/drone-metronome' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:text-gray-900'"
              >
                Metronome
              </NuxtLink>
            </nav>
            <div class="text-sm text-gray-500 hidden md:block">
              Chord-Melody Study
            </div>
          </div>
        </div>
      </div>
    </header>

    <!-- Page Content -->
    <NuxtPage />
  </div>
</template>