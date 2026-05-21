<template>
  <div class="requester-home-page">
    <!-- Header -->
    <div class="request-page-header">
      <div>
        <h3 class="request-page-title">
          <i class="bi bi-speedometer2"></i>
          Requester Dashboard
        </h3>
        <p>Overview of your hiring requests, pending actions and key insights</p>
      </div>

      <div class="header-actions">
        <RouterLink to="/my-requests" class="btn btn-outline-primary btn-action">
          <i class="bi bi-list-check"></i>
          My Requests
        </RouterLink>

        <button class="btn btn-success btn-action" @click="goToNewRequest">
          <i class="bi bi-plus-lg"></i>
          New Request
        </button>
      </div>
    </div>

    <!-- KPI Cards -->
    <div class="row g-3 mb-4">
      <div class="col-xl-3 col-md-6">
        <div class="metric-card metric-blue">
          <div class="metric-icon">
            <i class="bi bi-files"></i>
          </div>
          <div>
            <div class="metric-label">Total Requests</div>
            <div class="metric-value">{{ totalCount }}</div>
          </div>
        </div>
      </div>

      <div class="col-xl-3 col-md-6">
        <div class="metric-card metric-orange">
          <div class="metric-icon">
            <i class="bi bi-hourglass-split"></i>
          </div>
          <div>
            <div class="metric-label">In Progress</div>
            <div class="metric-value">{{ inProgressCount }}</div>
          </div>
        </div>
      </div>

      <div class="col-xl-3 col-md-6">
        <div class="metric-card metric-red">
          <div class="metric-icon">
            <i class="bi bi-arrow-counterclockwise"></i>
          </div>
          <div>
            <div class="metric-label">Returned for Rework</div>
            <div class="metric-value">{{ returnedCount }}</div>
          </div>
        </div>
      </div>

      <div class="col-xl-3 col-md-6">
        <div class="metric-card metric-green">
          <div class="metric-icon">
            <i class="bi bi-check-circle"></i>
          </div>
          <div>
            <div class="metric-label">Completed</div>
            <div class="metric-value">{{ completedCount }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Main Insights -->
    <div class="row g-4">
      <!-- Status Overview -->
      <div class="col-xl-7">
        <div class="dashboard-card">
          <div class="dashboard-card-header">
            <div>
              <h5>Status Overview</h5>
              <p>Your requests grouped by current status</p>
            </div>
            <i class="bi bi-bar-chart-line card-header-icon"></i>
          </div>

          <div class="status-chart-list">
            <div
              v-for="item in statusChart"
              :key="item.status"
              class="status-chart-row"
            >
              <div class="status-chart-label">
                <span class="status-dot" :class="item.color"></span>
                {{ item.status }}
              </div>

              <div class="status-chart-track">
                <div
                  class="status-chart-fill"
                  :class="item.color"
                  :style="{ width: item.percent + '%' }"
                ></div>
              </div>

              <div class="status-chart-value">{{ item.count }}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="col-xl-5">
        <div class="dashboard-card quick-action-card">
          <div class="dashboard-card-header">
            <div>
              <h5>Quick Actions</h5>
              <p>Common actions for requester</p>
            </div>
            <i class="bi bi-lightning-charge card-header-icon"></i>
          </div>

          <div class="quick-action-list">
            <button class="quick-action-btn primary" @click="goToNewRequest">
              <div>
                <i class="bi bi-plus-circle"></i>
              </div>
              <span>Submit New Hiring Request</span>
            </button>

            <RouterLink to="/my-requests" class="quick-action-btn info">
              <div>
                <i class="bi bi-list-check"></i>
              </div>
              <span>View All My Requests</span>
            </RouterLink>

            <button class="quick-action-btn warning" @click="goToReturnedRequests">
              <div>
                <i class="bi bi-arrow-return-left"></i>
              </div>
              <span>Review Returned Requests</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Nature Chart -->
      <div class="col-xl-5">
        <div class="dashboard-card">
          <div class="dashboard-card-header">
            <div>
              <h5>Nature of Employment</h5>
              <p>Distribution by employment type</p>
            </div>
            <i class="bi bi-pie-chart card-header-icon"></i>
          </div>

          <div class="nature-list">
            <div
              v-for="item in natureChart"
              :key="item.nature"
              class="nature-item"
            >
              <div class="nature-icon">
                <i :class="item.icon"></i>
              </div>

              <div class="nature-content">
                <div class="nature-title">{{ item.nature }}</div>
                <div class="nature-bar">
                  <div :style="{ width: item.percent + '%' }"></div>
                </div>
              </div>

              <div class="nature-count">{{ item.count }}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Returned Requests -->
      <div class="col-xl-7">
        <div class="dashboard-card">
          <div class="dashboard-card-header">
            <div>
              <h5>Requests Needing Your Action</h5>
              <p>Returned requests requiring correction/resubmission</p>
            </div>
            <i class="bi bi-exclamation-circle card-header-icon danger"></i>
          </div>

          <div v-if="returnedRequests.length" class="mini-request-list">
            <div
              v-for="item in returnedRequests"
              :key="item.Id"
              class="mini-request-item returned"
            >
              <div>
                <div class="mini-request-title">
                  {{ item.RequestNo }} - {{ item.CandidateName }}
                </div>
                <div class="mini-request-subtitle">
                  {{ item.CandidatePosition }} • {{ item.NatureOfEmployment }}
                </div>
                <div class="mini-request-comment">
                  {{ item.HRComments || 'Returned for rework. Please check update history.' }}
                </div>
              </div>

              <RouterLink to="/my-requests" class="mini-action-btn">
                Resubmit
              </RouterLink>
            </div>
          </div>

          <div v-else class="empty-dashboard-box">
            <i class="bi bi-check2-circle"></i>
            <div>No returned requests pending your action.</div>
          </div>
        </div>
      </div>

      <!-- Recent Requests -->
      <div class="col-xl-12">
        <div class="dashboard-card">
          <div class="dashboard-card-header">
            <div>
              <h5>Recent Requests</h5>
              <p>Latest hiring requests submitted by you</p>
            </div>
            <RouterLink to="/my-requests" class="view-all-link">
              View All
              <i class="bi bi-arrow-right"></i>
            </RouterLink>
          </div>

          <div class="table-wrap p-0">
            <table class="table request-table dashboard-table mb-0">
              <thead>
                <tr>
                  <th>Request No</th>
                  <th>Candidate</th>
                  <th>Position</th>
                  <th>Nature of Employment</th>
                  <th>Status</th>
                  <th>Pending With</th>
                  <th>Modified</th>
                </tr>
              </thead>

              <tbody>
                <tr v-for="item in recentRequests" :key="item.Id">
                  <td>
                    <span class="request-no">{{ item.RequestNo }}</span>
                  </td>
                  <td>{{ item.CandidateName || '-' }}</td>
                  <td>{{ item.CandidatePosition || '-' }}</td>
                  <td>
                    <span class="nature-pill">{{ item.NatureOfEmployment || '-' }}</span>
                  </td>
                  <td>
                    <span class="status-pill" :class="getStatusClass(item.RequestStatus)">
                      <span></span>
                      {{ item.RequestStatus || '-' }}
                    </span>
                  </td>
                  <td>{{ item.PendingWith || '-' }}</td>
                  <td>{{ item.Modified || '-' }}</td>
                </tr>

                <tr v-if="recentRequests.length === 0">
                  <td colspan="7" class="empty-row">
                    <i class="bi bi-inbox"></i>
                    <div>No requests found.</div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <!-- Loading Overlay -->
    <div v-if="loading" class="dashboard-loading">
      <div class="spinner-border text-primary"></div>
      <div>Loading dashboard...</div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import hiringRequestService from '../../services/hiringRequestService'
import spRestService from '../../services/spRestService'

const router = useRouter()

const loading = ref(false)
const requests = ref([])
const currentUser = ref(null)
const activePanel = ref('overview')

const totalCount = computed(() => requests.value.length)

const inProgressCount = computed(() =>
  requests.value.filter(x =>
    ['Submitted', 'HR Review', 'HR Processing', 'Finance Review', 'Finance Completed'].includes(x.RequestStatus)
  ).length
)

const returnedCount = computed(() =>
  requests.value.filter(x => x.RequestStatus === 'Returned').length
)

const completedCount = computed(() =>
  requests.value.filter(x => x.RequestStatus === 'Hiring Completed').length
)

const returnedRequests = computed(() =>
  requests.value
    .filter(x => x.RequestStatus === 'Returned')
    .slice(0, 4)
)

const recentRequests = computed(() =>
  [...requests.value].slice(0, 6)
)

const statusChart = computed(() => {
  const statuses = [
    { status: 'Draft', color: 'chart-gray' },
    { status: 'Submitted', color: 'chart-blue' },
    { status: 'HR Processing', color: 'chart-orange' },
    { status: 'Finance Review', color: 'chart-purple' },
    { status: 'Returned', color: 'chart-red' },
    { status: 'Hiring Completed', color: 'chart-green' }
  ]

  return statuses
    .map(x => {
      const count = requests.value.filter(r => r.RequestStatus === x.status).length
      return {
        ...x,
        count,
        percent: totalCount.value ? Math.round((count / totalCount.value) * 100) : 0
      }
    })
    .filter(x => x.count > 0)
})

const natureChart = computed(() => {
  const icons = {
    Indefinite: 'bi bi-person-badge',
    Permanent: 'bi bi-person-check',
    Freelancer: 'bi bi-briefcase',
    'Individual Contributor': 'bi bi-person-workspace'
  }

  const groups = {}

  requests.value.forEach(x => {
    const key = x.NatureOfEmployment || 'Not Specified'
    groups[key] = (groups[key] || 0) + 1
  })

  return Object.keys(groups).map(key => ({
    nature: key,
    count: groups[key],
    percent: totalCount.value ? Math.round((groups[key] / totalCount.value) * 100) : 0,
    icon: icons[key] || 'bi bi-person'
  }))
})

async function loadDashboard() {
  try {
    loading.value = true

    currentUser.value = await spRestService.getCurrentUser()

    const email = currentUser.value?.Email || ''
    const data = await hiringRequestService.getRequesterRequests(email)

    requests.value = data.map(mapRequestItem)
  } catch (error) {
    console.error('Requester dashboard load error', error)
  } finally {
    loading.value = false
  }
}

function goToReturnedRequests() {
  router.push('/my-requests?tab=returned')
}

function mapRequestItem(item) {
  const status = item.RequestStatus || ''

  return {
    Id: item.Id,
    RequestNo: item.RequestNo || '',
    CandidateName: item.CandidateName || '',
    CandidatePosition: item.CandidatePosition || '',
    NatureOfEmployment: item.NatureOfEmployment || '',
    HiringBudget: item.HiringBudget || '',
    RequestStatus: status,
    PendingWith:
      status === 'Draft'
        ? '-'
        : item.CurrentApproverName || item.CurrentApproverEmail || '-',
    CurrentApproverName: item.CurrentApproverName || '',
    CurrentApproverEmail: item.CurrentApproverEmail || '',
    HRComments: item.HRComments || '',
    Modified: formatDate(item.Modified)
  }
}

function goToNewRequest() {
  router.push('/my-requests?new=1')
}

function getStatusClass(status) {
  switch (status) {
    case 'Submitted':
    case 'HR Review':
      return 'status-blue'
    case 'HR Processing':
    case 'Finance Review':
    case 'Finance Completed':
      return 'status-orange'
    case 'Returned':
      return 'status-red'
    case 'Hiring Completed':
      return 'status-green'
    case 'Draft':
      return 'status-gray'
    default:
      return 'status-gray'
  }
}

function formatDate(value) {
  if (!value) return ''
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return ''
  return d.toISOString().split('T')[0]
}

onMounted(async () => {
  await loadDashboard()
})
</script>