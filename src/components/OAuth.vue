<script setup>
import { onMounted } from 'vue'
import { Button } from 'primevue'
import Sheets from './Sheets.vue'
import { useGoogleAuth } from '@/composables/useGoogleAuth'

const {
  isSignedIn,
  loadScript,
  initializeGapiClient,
  initializeGisClient,
  signIn,
  signOut,
  restoreSession,
} = useGoogleAuth()

function gapiLoaded() {
  window.gapi.load('client', initializeGapiClient)
}

function gisLoaded() {
  restoreSession()
  initializeGisClient()
}

onMounted(() => {
  loadScript('https://apis.google.com/js/api.js', gapiLoaded)
  loadScript('https://accounts.google.com/gsi/client', gisLoaded)
})
</script>

<template>
  <div class="p-4">
    <h1 class="text-xl font-bold mb-2">Google Sheets API Quickstart</h1>

    <div class="space-x-2 mb-4 bg-red-500">
      <Button
        v-if="!isSignedIn"
        @click="signIn"
        class="px-3 py-1 bg-blue-600 text-white rounded"
      >
        Authorize
      </Button>

      <Button
        v-else
        @click="signOut"
        class="px-3 py-1 bg-red-600 text-white rounded"
      >
        Sign Out
      </Button>
    </div>

    <Sheets v-if="isSignedIn" />
  </div>
</template>
