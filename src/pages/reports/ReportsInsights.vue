<template>

  <div v-if="!accessChecked" class="table-loading">
    <div class="spinner-border spinner-border-sm me-2"></div>
    Checking access...
  </div>

  <div v-else-if="!hasReportAccess" class="access-denied-card">
    <div class="access-denied-icon">
      <i class="bi bi-shield-lock"></i>
    </div>
    <h4>Access Restricted</h4>
    <p>You do not have permission to access Reports & Insights.</p>
  </div>

  <div v-else class="reports-page">

    <div class="request-page-header">
      <div>
        <h3 class="request-page-title">
          <i class="bi bi-bar-chart-line"></i>
          Reports & Insights
        </h3>
        <p>Analyze hiring request trends, status, finance movement and completion insights</p>
      </div>

      <div class="header-actions">
        <button class="btn btn-outline-primary btn-action" @click="loadReports">
          <i class="bi bi-arrow-clockwise"></i>
          Refresh
        </button>

        <button class="btn btn-success btn-action" @click="exportToExcel">
          <i class="bi bi-file-earmark-excel"></i>
          Export Excel
        </button>
      </div>
    </div>

    <div class="row g-3 mb-4">
      <div class="col-xl-3 col-md-6">
        <div class="metric-card metric-blue">
          <div class="metric-icon"><i class="bi bi-files"></i></div>
          <div>
            <div class="metric-label">Total Requests</div>
            <div class="metric-value">{{ totalCount }}</div>
          </div>
        </div>
      </div>

      <div class="col-xl-3 col-md-6">
        <div class="metric-card metric-orange">
          <div class="metric-icon"><i class="bi bi-hourglass-split"></i></div>
          <div>
            <div class="metric-label">In Progress</div>
            <div class="metric-value">{{ inProgressCount }}</div>
          </div>
        </div>
      </div>

      <div class="col-xl-3 col-md-6">
        <div class="metric-card metric-green">
          <div class="metric-icon"><i class="bi bi-check-circle"></i></div>
          <div>
            <div class="metric-label">Completed</div>
            <div class="metric-value">{{ completedCount }}</div>
          </div>
        </div>
      </div>

      <div class="col-xl-3 col-md-6">
        <div class="metric-card metric-red">
          <div class="metric-icon"><i class="bi bi-arrow-return-left"></i></div>
          <div>
            <div class="metric-label">Returned</div>
            <div class="metric-value">{{ returnedCount }}</div>
          </div>
        </div>
      </div>
    </div>

    <div class="filter-card">
      <div class="row g-3">
        <div class="col-lg-3">
          <select v-model="filters.status" class="form-select modern-select">
            <option value="">All Status</option>
            <option v-for="s in statusList" :key="s" :value="s">{{ s }}</option>
          </select>
        </div>

        <div class="col-lg-3">
          <select v-model="filters.nature" class="form-select modern-select">
            <option value="">All Nature of Employment</option>
            <option v-for="n in natureList" :key="n" :value="n">{{ n }}</option>
          </select>
        </div>

        <div class="col-lg-2">
          <select v-model="filters.budget" class="form-select modern-select">
            <option value="">All Budget</option>
            <option value="QEERI">QEERI</option>
            <option value="SRO">SRO</option>
          </select>
        </div>

        <div class="col-lg-2">
          <input v-model="filters.fromDate" type="date" class="form-control modern-select" />
        </div>

        <div class="col-lg-2">
          <input v-model="filters.toDate" type="date" class="form-control modern-select" />
        </div>
      </div>
    </div>

    <div class="row g-4 mb-4">
      <div class="col-xl-6">
        <div class="dashboard-card">
          <div class="dashboard-card-header">
            <div>
              <h5>Status Distribution</h5>
              <p>Requests grouped by current status</p>
            </div>
            <i class="bi bi-pie-chart card-header-icon"></i>
          </div>

          <v-chart class="report-chart" :option="statusChartOption" autoresize />
        </div>
      </div>

      <div class="col-xl-6">
        <div class="dashboard-card">
          <div class="dashboard-card-header">
            <div>
              <h5>Nature of Employment</h5>
              <p>Hiring requests by employment type</p>
            </div>
            <i class="bi bi-diagram-3 card-header-icon"></i>
          </div>

          <v-chart class="report-chart" :option="natureChartOption" autoresize />
        </div>
      </div>

      <div class="col-xl-6">
        <div class="dashboard-card">
          <div class="dashboard-card-header">
            <div>
              <h5>Budget Split</h5>
              <p>QEERI vs SRO hiring budget distribution</p>
            </div>
            <i class="bi bi-wallet2 card-header-icon"></i>
          </div>

          <v-chart class="report-chart" :option="budgetChartOption" autoresize />
        </div>
      </div>

      <div class="col-xl-6">
        <div class="dashboard-card">
          <div class="dashboard-card-header">
            <div>
              <h5>Monthly Trend</h5>
              <p>Requests created month wise</p>
            </div>
            <i class="bi bi-graph-up-arrow card-header-icon"></i>
          </div>

          <v-chart class="report-chart" :option="monthlyTrendOption" autoresize />
        </div>
      </div>
    </div>

    <div class="request-card">
      <div class="request-tabs">
        <button :class="{ active: activeTab === 'all' }" @click="activeTab = 'all'">
          <i class="bi bi-table"></i>
          All Requests
        </button>

        <button :class="{ active: activeTab === 'pending' }" @click="activeTab = 'pending'">
          <i class="bi bi-hourglass-split"></i>
          Pending
        </button>

        <button :class="{ active: activeTab === 'completed' }" @click="activeTab = 'completed'">
          <i class="bi bi-check-circle"></i>
          Completed
        </button>

        <button :class="{ active: activeTab === 'returned' }" @click="activeTab = 'returned'">
          <i class="bi bi-arrow-return-left"></i>
          Returned
        </button>
      </div>

      <div v-if="loading" class="table-loading">
        <div class="spinner-border spinner-border-sm me-2"></div>
        Loading report data...
      </div>

      <div v-else class="table-wrap">
        <table class="table request-table reports-table mb-0">
          <thead>
            <tr>
              <th>Request No</th>
              <th>Candidate</th>
              <th>Position</th>
              <th>Nature of Employment</th>
              <th>Budget</th>
              <th>Center</th>
              <th>Requestor</th>
              <th>Status</th>
              <th>Pending With</th>
              <th>Finance Code</th>
              <th>Submitted</th>
              <th>Completed</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="item in tabularRequests" :key="item.Id">
              <td><span class="request-no">{{ item.RequestNo }}</span></td>
              <td>{{ item.CandidateName || '-' }}</td>
              <td>{{ item.CandidatePosition || '-' }}</td>
              <td><span class="nature-pill">{{ item.NatureOfEmployment || '-' }}</span></td>
              <td>{{ item.HiringBudget || '-' }}</td>
              <td>{{ item.Center || '-' }}</td>
              <td>{{ item.RequestorName || item.RequestorEmail || '-' }}</td>
              <td>
                <span class="status-pill" :class="getStatusClass(item.RequestStatus)">
                  <span></span>
                  {{ item.RequestStatus || '-' }}
                </span>
              </td>
              <td>{{ item.CurrentApproverName || '-' }}</td>
              <td>{{ item.FinanceCostAccountCode || '-' }}</td>
              <td>{{ item.SubmittedDate || '-' }}</td>
              <td>{{ item.CompletedDate || '-' }}</td>
            </tr>

            <tr v-if="tabularRequests.length === 0">
              <td colspan="12" class="empty-row">
                <i class="bi bi-inbox"></i>
                <div>No records found.</div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div v-if="toast.show" class="app-toast" :class="toast.type === 'success' ? 'toast-success' : 'toast-error'">
      <div class="toast-icon">
        <i class="bi" :class="toast.type === 'success' ? 'bi-check-circle-fill' : 'bi-exclamation-triangle-fill'"></i>
      </div>
      <div>
        <div class="toast-title">{{ toast.title }}</div>
        <div class="toast-message">{{ toast.message }}</div>
      </div>
      <button class="toast-close" @click="toast.show = false">
        <i class="bi bi-x"></i>
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import * as XLSX from 'xlsx'
import VChart from 'vue-echarts'
import { use } from 'echarts/core'
import { PieChart, BarChart, LineChart } from 'echarts/charts'
import {
  GridComponent,
  TooltipComponent,
  LegendComponent
} from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import hiringRequestService from '../../services/hiringRequestService'

import spRestService from '../../services/spRestService'
import appSettings from '../../config/appSettings'

use([
  PieChart,
  BarChart,
  LineChart,
  GridComponent,
  TooltipComponent,
  LegendComponent,
  CanvasRenderer
])

const loading = ref(false)
const requests = ref([])
const activeTab = ref('all')

const currentUser = ref(null)
const systemConfig = ref({})
const hasReportAccess = ref(false)
const accessChecked = ref(false)

const filters = ref({
  status: '',
  nature: '',
  budget: '',
  fromDate: '',
  toDate: ''
})

const toast = ref({
  show: false,
  type: 'success',
  title: '',
  message: ''
})

const totalCount = computed(() => filteredRequests.value.length)

const inProgressCount = computed(() =>
  filteredRequests.value.filter(x =>
    ['Submitted', 'HR Review', 'HR Processing', 'Finance Review', 'Finance Completed'].includes(x.RequestStatus)
  ).length
)

const completedCount = computed(() =>
  filteredRequests.value.filter(x => x.RequestStatus === 'Hiring Completed').length
)

const returnedCount = computed(() =>
  filteredRequests.value.filter(x => x.RequestStatus === 'Returned').length
)

const statusList = computed(() =>
  [...new Set(requests.value.map(x => x.RequestStatus).filter(Boolean))]
)

const natureList = computed(() =>
  [...new Set(requests.value.map(x => x.NatureOfEmployment).filter(Boolean))]
)

const filteredRequests = computed(() => {
  let data = [...requests.value]

  if (filters.value.status) {
    data = data.filter(x => x.RequestStatus === filters.value.status)
  }

  if (filters.value.nature) {
    data = data.filter(x => x.NatureOfEmployment === filters.value.nature)
  }

  if (filters.value.budget) {
    data = data.filter(x => x.HiringBudget === filters.value.budget)
  }

  if (filters.value.fromDate) {
    data = data.filter(x => x.CreatedDateRaw >= filters.value.fromDate)
  }

  if (filters.value.toDate) {
    data = data.filter(x => x.CreatedDateRaw <= filters.value.toDate)
  }

  return data
})

const tabularRequests = computed(() => {
  let data = [...filteredRequests.value]

  if (activeTab.value === 'pending') {
    data = data.filter(x =>
      ['Submitted', 'HR Review', 'HR Processing', 'Finance Review', 'Finance Completed'].includes(x.RequestStatus)
    )
  }

  if (activeTab.value === 'completed') {
    data = data.filter(x => x.RequestStatus === 'Hiring Completed')
  }

  if (activeTab.value === 'returned') {
    data = data.filter(x => x.RequestStatus === 'Returned')
  }

  return data
})

const statusChartOption = computed(() => {
  const data = groupByCount(filteredRequests.value, 'RequestStatus')

  return {
    tooltip: { trigger: 'item' },
    legend: { bottom: 0 },
    series: [
      {
        type: 'pie',
        radius: ['45%', '70%'],
        center: ['50%', '43%'],
        data: Object.keys(data).map(k => ({ name: k || 'Not Specified', value: data[k] }))
      }
    ]
  }
})

const natureChartOption = computed(() => {
  const data = groupByCount(filteredRequests.value, 'NatureOfEmployment')

  return {
    tooltip: { trigger: 'axis' },
    grid: { left: 40, right: 20, bottom: 40, top: 20 },
    xAxis: {
      type: 'category',
      data: Object.keys(data)
    },
    yAxis: { type: 'value' },
    series: [
      {
        type: 'bar',
        data: Object.values(data),
        barWidth: 38
      }
    ]
  }
})

const budgetChartOption = computed(() => {
  const data = groupByCount(filteredRequests.value, 'HiringBudget')

  return {
    tooltip: { trigger: 'item' },
    legend: { bottom: 0 },
    series: [
      {
        type: 'pie',
        radius: '65%',
        center: ['50%', '43%'],
        data: Object.keys(data).map(k => ({ name: k || 'Not Specified', value: data[k] }))
      }
    ]
  }
})

const monthlyTrendOption = computed(() => {
  const data = {}

  filteredRequests.value.forEach(x => {
    const key = x.CreatedMonth || 'Unknown'
    data[key] = (data[key] || 0) + 1
  })

  const months = Object.keys(data).sort()

  return {
    tooltip: { trigger: 'axis' },
    grid: { left: 40, right: 20, bottom: 40, top: 20 },
    xAxis: {
      type: 'category',
      data: months
    },
    yAxis: { type: 'value' },
    series: [
      {
        type: 'line',
        smooth: true,
        data: months.map(m => data[m])
      }
    ]
  }
})

async function loadSystemConfig() {
  const data = await spRestService.getItems(
    appSettings.lists.hiringSystemConfig,
    `?$filter=IsActive eq 1`
  )

  const config = {}

  data.forEach(x => {
    config[x.ConfigKey] = x.ConfigValue || ''
  })

  systemConfig.value = config
}

function normalizeEmail(value) {
  return String(value || '').trim().toLowerCase()
}

function emailInConfig(userEmail, configValue) {
  const email = normalizeEmail(userEmail)

  return String(configValue || '')
    .split(/[;,]/)
    .map(x => normalizeEmail(x))
    .filter(Boolean)
    .includes(email)
}

function checkReportAccess() {
  const email = currentUser.value?.Email || ''

  hasReportAccess.value =
    emailInConfig(email, systemConfig.value.HR_FOCALPOINT) ||
    emailInConfig(email, systemConfig.value.HR_MANAGER) ||
    emailInConfig(email, systemConfig.value.FINANCE_TEAM) ||
    emailInConfig(email, systemConfig.value.SYSTEM_ADMIN)
}

async function loadReports() {
  try {
    loading.value = true

    const data = await hiringRequestService.getAllRequestsForReports()

    requests.value = data.map(mapReportItem)
  } catch (error) {
    console.error('Report load error', error)
    showToast('error', 'Load Failed', 'Unable to load reports.')
  } finally {
    loading.value = false
  }
}

function mapReportItem(item) {
  return {
    Id: item.Id,
    RequestNo: item.RequestNo || '',
    CandidateName: item.CandidateName || '',
    CandidatePosition: item.CandidatePosition || '',
    NatureOfEmployment: item.NatureOfEmployment || '',
    HiringBudget: item.HiringBudget || '',
    Center: item.Center || '',
    RequestorName: item.RequestorName || '',
    RequestorEmail: item.RequestorEmail || '',
    RequestStatus: item.RequestStatus || '',
    CurrentApproverName: item.CurrentApproverName || '',
    FinanceCostAccountCode: item.FinanceCostAccountCode || '',
    SubmittedDate: formatDate(item.SubmittedDate),
    CompletedDate: formatDate(item.CompletedDate),
    CreatedDateRaw: formatDate(item.Created),
    CreatedMonth: formatMonth(item.Created)
  }
}

function groupByCount(data, field) {
  return data.reduce((acc, item) => {
    const key = item[field] || 'Not Specified'
    acc[key] = (acc[key] || 0) + 1
    return acc
  }, {})
}

function exportToExcel() {
  const rows = tabularRequests.value.map(x => ({
    'Request No': x.RequestNo,
    Candidate: x.CandidateName,
    Position: x.CandidatePosition,
    'Nature of Employment': x.NatureOfEmployment,
    Budget: x.HiringBudget,
    Center: x.Center,
    Requestor: x.RequestorName || x.RequestorEmail,
    Status: x.RequestStatus,
    'Pending With': x.CurrentApproverName,
    'Finance Cost Account Code': x.FinanceCostAccountCode,
    'Submitted Date': x.SubmittedDate,
    'Completed Date': x.CompletedDate
  }))

  const worksheet = XLSX.utils.json_to_sheet(rows)
  const workbook = XLSX.utils.book_new()

  XLSX.utils.book_append_sheet(workbook, worksheet, 'Hiring Requests')

  XLSX.writeFile(workbook, `Hiring_Requests_Report_${new Date().toISOString().slice(0, 10)}.xlsx`)

  showToast('success', 'Export Completed', 'Excel report downloaded successfully.')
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

function formatMonth(value) {
  if (!value) return ''
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return ''
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

function showToast(type, title, message) {
  toast.value = { show: true, type, title, message }

  setTimeout(() => {
    toast.value.show = false
  }, 3500)
}

onMounted(async () => {
  try {
    currentUser.value = await spRestService.getCurrentUser()

    await loadSystemConfig()
    checkReportAccess()

    if (hasReportAccess.value) {
      await loadReports()
    }
  } finally {
    accessChecked.value = true
  }
})
</script>

<style scoped>
.reports-page {
  max-width: 100%;
}

.report-chart {
  height: 330px;
}

.reports-table {
  min-width: 1500px;
}

.table-loading {
  padding: 45px;
  text-align: center;
  color: #64748b;
}

.nature-pill {
  display: inline-flex;
  background: #eef2ff;
  color: #4338ca;
  border-radius: 8px;
  padding: 6px 10px;
  font-size: 12px;
  font-weight: 800;
  white-space: nowrap;
}
</style>