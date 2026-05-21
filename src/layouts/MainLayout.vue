<template>
  <div class="app-layout">
    <AppHeader />

    <AppSidebar
      :collapsed="sidebarCollapsed"
      @toggle="sidebarCollapsed = !sidebarCollapsed"
    />

    <main
      class="app-content"
      :class="{ 'sidebar-collapsed': sidebarCollapsed }"
    >
      <router-view />
    </main>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import AppHeader from '../components/layout/AppHeader.vue'
import AppSidebar from '../components/layout/AppSidebar.vue'

const sidebarCollapsed = ref(false)
</script>