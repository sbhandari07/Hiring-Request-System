<template>
  <header class="app-header">
    <div class="header-left">
      <img :src="logoUrl" class="header-logo" alt="QEERI" />

      <div class="header-title">
        Hiring Request System
      </div>
    </div>

    <div class="header-user">
      <div class="user-text">
        <div class="user-name">{{ userDisplayName }}</div>
        <div class="user-role">Logged In user</div>
      </div>

      <div class="user-avatar">{{ userInitials }}</div>
    </div>
  </header>
</template>
<script setup>
import { computed, onMounted, ref } from 'vue'
import spRestService from '../../services/spRestService'

import logoUrl from '../../assets/qeeri-logo.png'

const currentUser = ref(null)

async function loadCurrentUser() {
  try {
    currentUser.value = await spRestService.getCurrentUser()
  } catch (error) {
    console.error('Current user load error', error)
  }
}

onMounted(async () => {
  await loadCurrentUser()
})


const userDisplayName = computed(() => {
  return (
    currentUser.value?.Title ||
    currentUser.value?.title ||
    'Guest User'
  )
})

const userInitials = computed(() => {
  const name = userDisplayName.value

  return name
    .split(' ')
    .map(x => x.charAt(0))
    .join('')
    .substring(0, 2)
    .toUpperCase()
})
</script>