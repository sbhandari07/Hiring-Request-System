<template>
  <aside class="app-sidebar" :class="{ collapsed }">
    <nav class="sidebar-menu">

      <!-- Overview -->
      <div class="menu-section">
        <button class="menu-header" @click="toggleSection('overview')">
          <span>
            <i class="bi bi-house-door-fill"></i>
            <span v-if="!collapsed">Overview</span>
          </span>
          <i
            v-if="!collapsed"
            class="bi"
            :class="openSections.overview ? 'bi-chevron-up' : 'bi-chevron-down'"
          ></i>
        </button>

        <div v-show="openSections.overview && !collapsed" class="submenu">
          <RouterLink to="/requester-dashboard" class="menu-link">
            <i class="bi bi-speedometer2"></i>
            <span>Requester Dashboard</span>
          </RouterLink>
        </div>
      </div>

      <!-- Requests -->
      <div class="menu-section">
        <button class="menu-header" @click="toggleSection('requests')">
          <span>
            <i class="bi bi-calendar-check-fill"></i>
            <span v-if="!collapsed">Requests</span>
          </span>
          <i
            v-if="!collapsed"
            class="bi"
            :class="openSections.requests ? 'bi-chevron-up' : 'bi-chevron-down'"
          ></i>
        </button>

        <div v-show="openSections.requests && !collapsed" class="submenu">
          <RouterLink to="/my-requests" class="menu-link">
            <i class="bi bi-list-check"></i>
            <span>My Requests</span>
          </RouterLink>
        </div>
      </div>

      <!-- HR -->
      <div class="menu-section">
        <button class="menu-header" @click="toggleSection('hr')">
          <span>
            <i class="bi bi-people-fill"></i>
            <span v-if="!collapsed">HR</span>
          </span>
          <i
            v-if="!collapsed"
            class="bi"
            :class="openSections.hr ? 'bi-chevron-up' : 'bi-chevron-down'"
          ></i>
        </button>

        <div v-show="openSections.hr && !collapsed" class="submenu">
          <RouterLink to="/hr-dashboard" class="menu-link">
            <i class="bi bi-person-check-fill"></i>
            <span>HR Dashboard</span>
          </RouterLink>
        </div>
      </div>

      <!-- Finance -->
      <div class="menu-section">
        <button class="menu-header" @click="toggleSection('finance')">
          <span>
            <i class="bi bi-cash-coin"></i>
            <span v-if="!collapsed">Finance</span>
          </span>
          <i
            v-if="!collapsed"
            class="bi"
            :class="openSections.finance ? 'bi-chevron-up' : 'bi-chevron-down'"
          ></i>
        </button>

        <div v-show="openSections.finance && !collapsed" class="submenu">
          <RouterLink to="/finance-dashboard" class="menu-link">
            <i class="bi bi-wallet2"></i>
            <span>Finance Dashboard</span>
          </RouterLink>
        </div>
      </div>

      <!-- Admin -->
      <div class="menu-section">
        <button class="menu-header" @click="toggleSection('admin')">
          <span>
            <i class="bi bi-gear-fill"></i>
            <span v-if="!collapsed">Admin</span>
          </span>
          <i
            v-if="!collapsed"
            class="bi"
            :class="openSections.admin ? 'bi-chevron-up' : 'bi-chevron-down'"
          ></i>
        </button>

        <div v-show="openSections.admin && !collapsed" class="submenu">
          <RouterLink to="/reports" class="menu-link">
            <i class="bi bi-bar-chart-line"></i>
            <span>Reports & Insights</span>
          </RouterLink>
        </div>
      </div>

    </nav>

    <div class="sidebar-footer">
      <button class="collapse-btn" @click="$emit('toggle')">
        <i
          class="bi"
          :class="collapsed ? 'bi-chevron-double-right' : 'bi-chevron-double-left'"
        ></i>
        <span v-if="!collapsed">Collapse</span>
      </button>
    </div>
  </aside>
</template>

<script setup>
import { reactive } from 'vue'

defineProps({
  collapsed: {
    type: Boolean,
    default: false
  }
})

defineEmits(['toggle'])

const openSections = reactive({
  overview: true,
  requests: true,
  hr: true,
  finance: true,
  admin: true
})

function toggleSection(section) {
  openSections[section] = !openSections[section]
}
</script>