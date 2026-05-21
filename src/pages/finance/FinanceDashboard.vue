<template>

  <div v-if="!accessChecked" class="table-loading">
    <div class="spinner-border spinner-border-sm me-2"></div>
    Checking access...
  </div>

  <div v-else-if="!hasFinanceAccess" class="access-denied-card">
    <div class="access-denied-icon">
      <i class="bi bi-shield-lock"></i>
    </div>
    <h4>Access Restricted</h4>
    <p>You do not have permission to access the Finance Dashboard.</p>
  </div>

  <div v-else class="finance-dashboard-page">


    <!-- Page Header -->
    <div class="request-page-header">
      <div>
        <h3 class="request-page-title">
          <i class="bi bi-cash-coin"></i>
          Finance Dashboard
        </h3>
        <p>Review finance requests and update cost account details</p>
      </div>

      <div class="header-actions">
        <button class="btn btn-outline-primary btn-action" @click="refreshData">
          <i class="bi bi-arrow-clockwise"></i>
          Refresh
        </button>
      </div>
    </div>

    <!-- Summary Cards -->
    <div class="row g-3 mb-4">
      <div class="col-xl-4 col-md-6">
        <div class="metric-card metric-orange">
          <div class="metric-icon">
            <i class="bi bi-hourglass-split"></i>
          </div>
          <div>
            <div class="metric-label">Pending Finance Review</div>
            <div class="metric-value">{{ pendingCount }}</div>
          </div>
        </div>
      </div>

      <div class="col-xl-4 col-md-6">
        <div class="metric-card metric-green">
          <div class="metric-icon">
            <i class="bi bi-check2-circle"></i>
          </div>
          <div>
            <div class="metric-label">Completed by Finance</div>
            <div class="metric-value">{{ completedCount }}</div>
          </div>
        </div>
      </div>

      <div class="col-xl-4 col-md-6">
        <div class="metric-card metric-blue">
          <div class="metric-icon">
            <i class="bi bi-files"></i>
          </div>
          <div>
            <div class="metric-label">Total Finance Requests</div>
            <div class="metric-value">{{ totalCount }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Filters -->
    <div class="filter-card">
      <div class="row g-3">
        <div class="col-lg-7">
          <div class="search-box">
            <i class="bi bi-search"></i>
            <input v-model="searchText" type="text"
              placeholder="Search by request no, candidate, position, requestor..." />
          </div>
        </div>

        <div class="col-lg-3">
          <select v-model="selectedNature" class="form-select modern-select">
            <option value="">All Nature of Employment</option>
            <option v-for="nature in natures" :key="nature" :value="nature">
              {{ nature }}
            </option>
          </select>
        </div>

        <div class="col-lg-2">
          <select v-model="activeTab" class="form-select modern-select">
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
          </select>
        </div>
      </div>
    </div>

    <!-- Main Card -->
    <div class="request-card">
      <!-- Tabs -->
      <div class="request-tabs">
        <button :class="{ active: activeTab === 'pending' }" @click="activeTab = 'pending'">
          <i class="bi bi-hourglass-split"></i>
          Pending
        </button>

        <button :class="{ active: activeTab === 'completed' }" @click="activeTab = 'completed'">
          <i class="bi bi-check-circle"></i>
          Completed
        </button>
      </div>

      <div v-if="loading" class="table-loading">
        <div class="spinner-border spinner-border-sm me-2"></div>
        Loading finance requests...
      </div>

      <div v-else class="table-wrap">
        <table class="table request-table finance-request-table mb-0">
          <thead>
            <tr>
              <th>Request No</th>
              <th>Candidate</th>
              <th>Position</th>
              <th>Nature of Employment</th>
              <th>Budget</th>
              <th>Requestor</th>
              <th>Status</th>
              <th>Charge Account</th>
              <th>Modified</th>
              <th class="text-end">Actions</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="item in filteredRequests" :key="item.Id">
              <td>
                <button class="request-link" @click="viewRequest(item)">
                  {{ item.RequestNo }}
                </button>
              </td>

              <td>{{ item.CandidateName }}</td>
              <td>{{ item.CandidatePosition }}</td>

              <td>
                <span class="nature-pill">{{ item.NatureOfEmployment }}</span>
              </td>

              <td>{{ item.HiringBudget }}</td>

              <td>
                <div class="user-cell">
                  <div class="user-avatar-small">
                    {{ getInitials(item.RequestorName || item.RequestorEmail) }}
                  </div>
                  <div>
                    <div class="user-name-small">
                      {{ item.RequestorName || item.RequestorEmail }}
                    </div>
                    <div class="user-email-small">
                      {{ item.RequestorEmail }}
                    </div>
                  </div>
                </div>
              </td>

              <td>
                <span class="status-pill" :class="getStatusClass(item.RequestStatus)">
                  <span></span>
                  {{ item.RequestStatus }}
                </span>
              </td>

              <td>{{ item.ChargeAccount || '-' }}</td>
              <td>{{ item.Modified }}</td>

              <td class="text-end">
                <div class="action-menu">
                  <button class="btn-icon" title="View" @click="viewRequest(item)">
                    <i class="bi bi-eye"></i>
                  </button>

                  <button v-if="item.RequestStatus === 'Finance Review'" class="action-btn warning"
                    @click="openFinanceAction(item)">
                    <i class="bi bi-pencil-square"></i>
                    Update Finance
                  </button>
                </div>
              </td>
            </tr>

            <tr v-if="filteredRequests.length === 0">
              <td colspan="10" class="empty-row">
                <i class="bi bi-inbox"></i>
                <div>No finance requests found.</div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Finance Modal -->
    <div class="modal fade" id="financeActionModal" tabindex="-1" ref="financeModalRef">
      <div class="modal-dialog modal-xl modal-dialog-scrollable">
        <div class="modal-content rounded-4 border-0">
          <div class="modal-header modal-header-blue">
            <div>
              <h5 class="modal-title">{{ modalTitle }}</h5>
              <small>{{ modalSubtitle }}</small>
            </div>
            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
          </div>

          <div class="modal-body">
            <div v-if="modalMode === 'view' && selectedItem" class="view-request-wrapper">
              <div class="view-section">
                <div class="view-section-title">
                  <i class="bi bi-info-circle"></i>
                  Request Details
                </div>

                <div class="view-grid">
                  <div class="view-item">
                    <label>Request No</label>
                    <div>{{ selectedItem.RequestNo || '-' }}</div>
                  </div>

                  <div class="view-item">
                    <label>Status</label>
                    <div>{{ selectedItem.RequestStatus || '-' }}</div>
                  </div>

                  <div class="view-item">
                    <label>Nature of Employment</label>
                    <div>{{ selectedItem.NatureOfEmployment || '-' }}</div>
                  </div>

                  <div class="view-item">
                    <label>Hiring Budget</label>
                    <div>{{ selectedItem.HiringBudget || '-' }}</div>
                  </div>

                  <div class="view-item">
                    <label>Candidate Name</label>
                    <div>{{ selectedItem.CandidateName || '-' }}</div>
                  </div>

                  <div class="view-item">
                    <label>Candidate Position</label>
                    <div>{{ selectedItem.CandidatePosition || '-' }}</div>
                  </div>

                  <div class="view-item">
                    <label>Requestor</label>
                    <div>{{ selectedItem.RequestorName || selectedItem.RequestorEmail || '-' }}</div>
                  </div>

                  <div class="view-item">
                    <label>Charge Account</label>
                    <div>{{ selectedItem.ChargeAccount || '-' }}</div>
                  </div>

                  <div class="view-item">
                    <label>Finance Cost Account Code</label>
                    <div>{{ selectedItem.FinanceCostAccountCode || '-' }}</div>
                  </div>
                </div>
              </div>

              <div class="view-section">
                <div class="view-section-title">
                  <i class="bi bi-paperclip"></i>
                  Attachments
                </div>

                <div v-if="requestDocuments.length" class="document-list">
                  <div v-for="doc in requestDocuments" :key="doc.id" class="document-row">
                    <div class="document-left">
                      <div class="document-icon">
                        <i class="bi bi-file-earmark-text"></i>
                      </div>

                      <div>
                        <div class="document-name">{{ doc.documentName }}</div>
                        <div class="document-file">{{ doc.fileName }}</div>
                      </div>
                    </div>

                    <a :href="doc.fileUrl" target="_blank" class="document-open-btn">
                      <i class="bi bi-box-arrow-up-right"></i>
                      Open
                    </a>
                  </div>
                </div>

                <div v-else class="empty-documents">
                  <i class="bi bi-folder2-open"></i>
                  <div>No attachments available</div>
                </div>
              </div>
            </div>

            <div v-else-if="modalMode === 'financeUpdate'" class="hr-action-wrapper">
              <div class="action-summary">
                <div>
                  <label>Request No</label>
                  <strong>{{ selectedItem?.RequestNo }}</strong>
                </div>

                <div>
                  <label>Candidate</label>
                  <strong>{{ selectedItem?.CandidateName }}</strong>
                </div>

                <div>
                  <label>Hiring Budget</label>
                  <strong>{{ selectedItem?.HiringBudget }}</strong>
                </div>
              </div>

              <div v-if="financeErrors.length" class="alert alert-danger">
                <ul class="mb-0">
                  <li v-for="(err, index) in financeErrors" :key="index">
                    {{ err }}
                  </li>
                </ul>
              </div>

              <div class="finance-route-box">
                <div class="finance-route-icon">
                  <i class="bi bi-wallet2"></i>
                </div>

                <div>
                  <div class="finance-route-title">Update finance details</div>
                  <div class="finance-route-text">
                    Provide cost account information and submit back to HR Focalpoint.
                  </div>
                </div>
              </div>

              <div class="row g-3 mt-1">
                <div class="col-md-6">
                  <label class="form-label fw-bold">
                    Finance Cost Account Code <span class="text-danger">*</span>
                  </label>
                  <input v-model="financeCostAccountCode" type="text" class="form-control"
                    placeholder="Enter finance cost account code" />
                </div>

                <div class="col-md-12">
                  <label class="form-label fw-bold">
                    Finance Comments <span class="text-danger">*</span>
                  </label>
                  <textarea v-model="financeComments" rows="5" class="form-control"
                    placeholder="Enter finance comments..."></textarea>
                </div>
              </div>
            </div>
          </div>

          <div class="modal-footer">
            <button class="btn btn-outline-secondary btn-sm" data-bs-dismiss="modal">
              Close
            </button>

            <button v-if="modalMode === 'financeUpdate'" class="btn btn-warning btn-sm" :disabled="saving"
              @click="submitFinanceUpdate">
              <span v-if="saving" class="spinner-border spinner-border-sm me-1"></span>
              Submit to HR
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Toast -->
    <div v-if="toast.show" class="app-toast" :class="toast.type === 'success' ? 'toast-success' : 'toast-error'">
      <div class="toast-icon">
        <i class="bi" :class="toast.type === 'success'
          ? 'bi-check-circle-fill'
          : 'bi-exclamation-triangle-fill'"></i>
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
import { Modal } from 'bootstrap'
import hiringRequestService from '../../services/hiringRequestService'
import spRestService from '../../services/spRestService'
import appSettings from '../../config/appSettings'

const loading = ref(false)
const saving = ref(false)

const searchText = ref('')
const selectedNature = ref('')
const activeTab = ref('pending')

const financeModalRef = ref(null)
const modalMode = ref('')
const modalTitle = ref('')
const modalSubtitle = ref('')
const selectedItem = ref(null)

const requests = ref([])
const requestDocuments = ref([])

const financeCostAccountCode = ref('')
const financeComments = ref('')
const financeErrors = ref([])

const hasFinanceAccess = ref(false)
const accessChecked = ref(false)
const systemConfig = ref({})

const currentUser = ref(null)

const toast = ref({
  show: false,
  type: 'success',
  title: '',
  message: ''
})

const totalCount = computed(() => requests.value.length)

const pendingCount = computed(() =>
  requests.value.filter(x => x.RequestStatus === 'Finance Review').length
)

const completedCount = computed(() =>
  requests.value.filter(x =>
    ['Finance Completed', 'Hiring Completed'].includes(x.RequestStatus)
  ).length
)

const natures = computed(() => {
  return [...new Set(requests.value.map(x => x.NatureOfEmployment).filter(Boolean))]
})

const filteredRequests = computed(() => {
  let data = [...requests.value]

  if (activeTab.value === 'pending') {
    data = data.filter(x => x.RequestStatus === 'Finance Review')
  }

  if (activeTab.value === 'completed') {
    data = data.filter(x =>
      ['Finance Completed', 'Hiring Completed'].includes(x.RequestStatus)
    )
  }

  if (selectedNature.value) {
    data = data.filter(x => x.NatureOfEmployment === selectedNature.value)
  }

  if (searchText.value) {
    const s = searchText.value.toLowerCase()

    data = data.filter(x =>
      String(x.RequestNo || '').toLowerCase().includes(s) ||
      String(x.CandidateName || '').toLowerCase().includes(s) ||
      String(x.CandidatePosition || '').toLowerCase().includes(s) ||
      String(x.RequestorEmail || '').toLowerCase().includes(s) ||
      String(x.RequestorName || '').toLowerCase().includes(s)
    )
  }

  return data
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

function checkFinanceAccess() {
  const email = currentUser.value?.Email || ''

  hasFinanceAccess.value =
    emailInConfig(email, systemConfig.value.HR_FOCALPOINT) ||
    emailInConfig(email, systemConfig.value.HR_MANAGER) ||
    emailInConfig(email, systemConfig.value.SYSTEM_ADMIN)
}

async function loadFinanceRequests() {
  try {
    loading.value = true

    const data = await hiringRequestService.getFinanceRequests()

    requests.value = data.map(mapFinanceRequestItem)
  } catch (error) {
    console.error('Finance load error', error)
    showToast('error', 'Load Failed', 'Unable to load finance requests.')
  } finally {
    loading.value = false
  }
}

function mapFinanceRequestItem(item) {
  return {
    Id: item.Id,
    RequestNo: item.RequestNo || '',
    CandidateName: item.CandidateName || '',
    CandidatePosition: item.CandidatePosition || '',
    NatureOfEmployment: item.NatureOfEmployment || '',
    HiringBudget: item.HiringBudget || '',
    RequestorName: item.RequestorName || '',
    RequestorEmail: item.RequestorEmail || '',
    RequestStatus: item.RequestStatus || '',
    CurrentStage: item.CurrentStage || '',
    CurrentApproverEmail: item.CurrentApproverEmail || '',
    CurrentApproverName: item.CurrentApproverName || '',
    HRFocalPointEmail: item.HRFocalPointEmail || '',
    HRManagerEmail: item.HRManagerEmail || '',
    FinanceTeamEmail: item.FinanceTeamEmail || '',
    HiringManagerEmail: item.HiringManagerEmail || '',
    ChargeAccount: item.ChargeAccount || '',
    FinanceCostAccountCode: item.FinanceCostAccountCode || '',
    FinanceComments: item.FinanceComments || '',
    Modified: formatDate(item.Modified)
  }
}

async function refreshData() {
  await loadFinanceRequests()
}

async function viewRequest(item) {
  modalMode.value = 'view'
  selectedItem.value = item
  modalTitle.value = 'View Hiring Request'
  modalSubtitle.value = item.RequestNo

  await loadRequestDocuments(item.RequestNo)

  openModal()
}

function openFinanceAction(item) {
  modalMode.value = 'financeUpdate'
  selectedItem.value = item
  financeCostAccountCode.value = item.FinanceCostAccountCode || item.ChargeAccount || ''
  financeComments.value = ''
  financeErrors.value = []

  modalTitle.value = 'Finance Update'
  modalSubtitle.value = item.RequestNo

  openModal()
}

async function submitFinanceUpdate() {
  financeErrors.value = []

  if (!financeCostAccountCode.value.trim()) {
    financeErrors.value.push('Finance Cost Account Code is required.')
  }

  if (!financeComments.value.trim()) {
    financeErrors.value.push('Finance comments are required.')
  }

  if (financeErrors.value.length) return

  try {
    saving.value = true

    const item = selectedItem.value

    await hiringRequestService.update(item.Id, {
      RequestStatus: 'Finance Completed',
      CurrentStage: 'FINANCE_COMPLETED',
      CurrentApproverEmail: item.HRFocalPointEmail || '',
      CurrentApproverName: 'HR Focalpoint',
      FinanceCostAccountCode: financeCostAccountCode.value,
      FinanceComments: financeComments.value
    })

    await addRequestHistory({
      requestId: item.Id,
      requestNo: item.RequestNo,
      updateType: 'Finance Update',
      status: 'Finance Completed',
      comments: financeComments.value
    })

    await createEmailNotification({
      to: item.HRFocalPointEmail,
      cc: item.RequestorEmail || '',
      subject: `Finance Completed Hiring Request - ${item.RequestNo}`,
      body: buildFinanceCompletedEmailBody(item),
      requestNo: item.RequestNo,
      // notificationType: 'Finance Completed'
    })

    closeModal()
    await loadFinanceRequests()

    showToast('success', 'Finance Updated', 'Finance details submitted back to HR.')
  } catch (error) {
    console.error('Finance submit error', error)
    showToast('error', 'Submit Failed', 'Unable to submit finance update.')
  } finally {
    saving.value = false
  }
}

async function loadRequestDocuments(requestNo) {
  try {
    const query =
      `?$select=Id,FileLeafRef,FileRef,Created,RequestNo,DocumentName` +
      `&$filter=RequestNo eq '${requestNo}'` +
      `&$orderby=Created desc`

    const data = await spRestService.getItems(
      appSettings.libraries.hiringRequestDocuments,
      query
    )

    requestDocuments.value = data.map(x => ({
      id: x.Id,
      fileName: x.FileLeafRef,
      fileUrl: x.FileRef,
      documentName: x.DocumentName || 'Document',
      created: formatDate(x.Created)
    }))
  } catch (error) {
    console.error('Document load error', error)
    requestDocuments.value = []
  }
}

async function addRequestHistory({ requestId, requestNo, updateType, status, comments }) {
  await spRestService.addItem(appSettings.lists.hiringRequestUpdates, {
    Title: `${requestNo} - ${updateType}`,
    HiringRequest: Number(requestId),
    RequestNo: requestNo,
    UpdateType: updateType,
    Status: status,
    Comments: comments,
    UpdatedByEmail: currentUser.value?.Email || '',
    UpdatedByName: currentUser.value?.Title || ''
  })
}

async function createEmailNotification({
  to,
  cc = '',
  subject,
  body,
  requestNo,
  notificationType
}) {
  if (!to) return

  await spRestService.addItem(appSettings.lists.emailQueue, {
    Title: subject,
    ToEmail: to,
    CcEmail: cc,
    Subject: subject,
    Body: body,
    RelatedRequestNo: requestNo,
    NotificationType: notificationType,
    IsSent: false
  })
}

function buildFinanceCompletedEmailBody(item) {
  return `
Dear HR Focalpoint,

Finance review has been completed for the hiring request.

Request No: ${item.RequestNo}
Candidate: ${item.CandidateName}
Position: ${item.CandidatePosition}
Finance Cost Account Code: ${financeCostAccountCode.value}

Finance Comments:
${financeComments.value}

Regards,
Finance Team
`
}

function openModal() {
  const modal = new Modal(financeModalRef.value)
  modal.show()
}

function closeModal() {
  const modal = Modal.getInstance(financeModalRef.value)
  if (modal) modal.hide()
}

function showToast(type, title, message) {
  toast.value = {
    show: true,
    type,
    title,
    message
  }

  setTimeout(() => {
    toast.value.show = false
  }, 3500)
}

function getStatusClass(status) {
  switch (status) {
    case 'Finance Review':
      return 'status-orange'
    case 'Finance Completed':
      return 'status-green'
    default:
      return 'status-gray'
  }
}

function getInitials(name) {
  if (!name) return '?'

  return name
    .split(' ')
    .map(x => x.charAt(0))
    .join('')
    .substring(0, 2)
    .toUpperCase()
}

function formatDate(value) {
  if (!value) return ''
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return ''
  return d.toISOString().split('T')[0]
}

onMounted(async () => {
  try {
    currentUser.value = await spRestService.getCurrentUser()

    await loadSystemConfig()
    checkFinanceAccess()

    if (hasFinanceAccess.value) {
      await loadFinanceRequests()
    }
  } finally {
    accessChecked.value = true
  }
})
</script>

<style scoped>
.finance-dashboard-page {
  max-width: 100%;
}

.finance-request-table {
  min-width: 1300px;
}

.request-link {
  border: 0;
  background: transparent;
  color: #0d6efd;
  font-weight: 800;
  padding: 0;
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

.user-cell {
  display: flex;
  align-items: center;
  gap: 10px;
}

.user-avatar-small {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: #dbeafe;
  color: #003b70;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 800;
}

.user-name-small {
  font-size: 13px;
  font-weight: 800;
  color: #0f172a;
}

.user-email-small {
  font-size: 11px;
  color: #64748b;
}

.action-menu {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 7px;
  flex-wrap: nowrap;
}

.action-btn {
  height: 34px;
  border-radius: 8px;
  padding: 0 11px;
  border: 1px solid transparent;
  font-size: 12px;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: #ffffff;
  white-space: nowrap;
}

.action-btn.warning {
  border-color: #f59e0b;
  color: #d97706;
}

.table-loading {
  padding: 45px;
  text-align: center;
  color: #64748b;
}

.finance-route-box {
  display: flex;
  align-items: flex-start;
  gap: 13px;
  background: #fff7ed;
  border: 1px solid #fed7aa;
  border-radius: 13px;
  padding: 14px 16px;
}

.finance-route-icon {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: #ffedd5;
  color: #d97706;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
}

.finance-route-title {
  font-size: 14px;
  font-weight: 800;
  color: #9a3412;
}

.finance-route-text {
  font-size: 13px;
  color: #7c2d12;
  margin-top: 3px;
}

.modal-header-blue {
  background: #003b70;
  color: #ffffff;
}

.modal-header-blue small {
  color: #dbeafe;
}

.view-request-wrapper {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.view-section {
  background: #ffffff;
  border: 1px solid #dbe7f2;
  border-radius: 12px;
  padding: 16px;
}

.view-section-title {
  color: #003b70;
  font-size: 15px;
  font-weight: 800;
  margin-bottom: 14px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.view-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14px;
}

.view-item {
  background: #f8fbff;
  border: 1px solid #e1edf8;
  border-radius: 10px;
  padding: 11px 13px;
}

.view-item label {
  display: block;
  font-size: 12px;
  color: #64748b;
  font-weight: 700;
  margin-bottom: 4px;
}

.view-item div {
  font-size: 14px;
  color: #0f172a;
  font-weight: 700;
  word-break: break-word;
}

.document-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.document-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #f8fbff;
  border: 1px solid #dbe7f2;
  border-radius: 12px;
  padding: 12px 14px;
}

.document-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.document-icon {
  width: 42px;
  height: 42px;
  border-radius: 10px;
  background: #e0ecff;
  color: #0d6efd;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
}

.document-name {
  font-size: 13px;
  font-weight: 800;
  color: #0f172a;
}

.document-file {
  font-size: 12px;
  color: #64748b;
  margin-top: 2px;
}

.document-open-btn {
  border: 1px solid #0d6efd;
  color: #0d6efd;
  background: #ffffff;
  border-radius: 8px;
  padding: 7px 12px;
  font-size: 12px;
  font-weight: 700;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.empty-documents {
  text-align: center;
  padding: 28px;
  color: #64748b;
}

.empty-documents i {
  font-size: 30px;
  margin-bottom: 8px;
  display: block;
}

.access-denied-card {
  background: #ffffff;
  border: 1px solid #fecaca;
  border-radius: 16px;
  padding: 42px;
  text-align: center;
  box-shadow: 0 8px 22px rgba(0, 59, 112, 0.08);
}

.access-denied-icon {
  width: 70px;
  height: 70px;
  margin: 0 auto 16px;
  border-radius: 18px;
  background: #fee2e2;
  color: #dc2626;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32px;
}
</style>