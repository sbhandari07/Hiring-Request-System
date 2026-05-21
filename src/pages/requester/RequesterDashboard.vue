<template>
    <div class="my-request-page">
        <!-- Page Header -->
        <div class="request-page-header">
            <div>
                <h3 class="request-page-title">
                    <i class="bi bi-clipboard-check"></i>
                    My Hiring Requests
                </h3>
                <p>View, track and submit your hiring requests</p>
            </div>

            <div class="header-actions">
                <button class="btn btn-success btn-action" @click="openNewRequest">
                    <i class="bi bi-plus-lg"></i>
                    New Request
                </button>

                <button class="btn btn-outline-primary btn-action" @click="refreshData">
                    <i class="bi bi-arrow-clockwise"></i>
                    Refresh
                </button>
            </div>
        </div>

        <!-- Summary Cards -->
        <div class="row g-3 mb-4">
            <div class="col-xl-3 col-md-6">
                <div class="metric-card metric-blue">
                    <div class="metric-icon">
                        <i class="bi bi-file-earmark-text"></i>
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
                        <div class="metric-label">Returned</div>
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

        <!-- Filter Card -->
        <div class="filter-card">
            <div class="row g-3">
                <div class="col-lg-7">
                    <div class="search-box">
                        <i class="bi bi-search"></i>
                        <input v-model="searchText" type="text"
                            placeholder="Search by request no, candidate, position..." />
                    </div>
                </div>

                <div class="col-lg-3">
                    <select v-model="selectedStatus" class="form-select modern-select">
                        <option value="">All Status</option>
                        <option value="Submitted">Submitted</option>
                        <option value="Returned">Returned</option>
                        <option value="HR Review">HR Review</option>
                        <option value="Finance Review">Finance Review</option>
                        <option value="HR Processing">HR Processing</option>
                        <option value="Hiring Completed">Hiring Completed</option>
                    </select>
                </div>

                <div class="col-lg-2">
                    <select v-model="selectedNature" class="form-select modern-select">
                        <option value="">All Nature of Employment</option>
                        <option value="Indefinite">Indefinite</option>
                        <option value="Permanent">Permanent</option>
                        <option value="Freelancer">Freelancer</option>
                        <option value="Individual Contributor">Individual Contributor</option>
                    </select>
                </div>
            </div>
        </div>

        <!-- Table Card -->
        <div class="request-card">
            <!-- Tabs -->
            <div class="request-tabs">
                <button :class="{ active: activeTab === 'all' }" @click="activeTab = 'all'">
                    <i class="bi bi-files"></i>
                    All Requests
                </button>

                <button :class="{ active: activeTab === 'pending' }" @click="activeTab = 'pending'">
                    <i class="bi bi-hourglass-split"></i>
                    Pending
                </button>

                <button :class="{ active: activeTab === 'returned' }" @click="activeTab = 'returned'">
                    <i class="bi bi-arrow-counterclockwise"></i>
                    Returned
                </button>

                <button :class="{ active: activeTab === 'completed' }" @click="activeTab = 'completed'">
                    <i class="bi bi-check-circle"></i>
                    Completed
                </button>
            </div>

            <div v-if="loading" class="text-center py-4 text-muted">
                <div class="spinner-border spinner-border-sm me-2"></div>
                Loading hiring requests...
            </div>

            <!-- Table -->
            <div v-else class="table-wrap">
                <table class="table request-table mb-0">
                    <thead>
                        <tr>
                            <th>Request No</th>
                            <th>Candidate</th>
                            <th>Position</th>
                            <th>Nature</th>
                            <th>Budget</th>
                            <th>Status</th>
                            <th>Pending With</th>
                            <th>Modified</th>
                            <th>HR Comments</th>
                            <th class="text-end">Actions</th>
                        </tr>
                    </thead>

                    <tbody>
                        <tr v-for="item in filteredRequests" :key="item.Id">
                            <td>
                                <span class="request-no">{{ item.RequestNo }}</span>
                            </td>
                            <td>{{ item.CandidateName }}</td>
                            <td>{{ item.CandidatePosition }}</td>
                            <td>{{ item.NatureOfEmployment }}</td>
                            <td>{{ item.HiringBudget }}</td>
                            <td>
                                <span class="status-pill" :class="getStatusClass(item.RequestStatus)">
                                    <span></span>
                                    {{ item.RequestStatus }}
                                </span>
                            </td>
                            <td>{{ item.PendingWith }}</td>
                            <td>{{ item.Modified }}</td>
                            <td>
                                <div v-if="item.RequestStatus === 'Returned'" class="return-comment-box">
                                    <i class="bi bi-chat-left-text"></i>
                                    <span>{{ item.ReturnComments || 'Returned for rework. Please check update history.'
                                        }}</span>
                                </div>

                                <span v-else class="text-muted">-</span>
                            </td>
                            <td class="text-end">
                                <button class="btn-icon" title="View" @click="viewRequest(item)">
                                    <i class="bi bi-eye"></i>
                                </button>

                                <button v-if="item.RequestStatus === 'Draft'" class="btn-icon" title="Edit Draft"
                                    @click="editRequest(item)">
                                    <i class="bi bi-pencil"></i>
                                </button>

                                <button v-if="item.RequestStatus === 'Returned'" class="btn-resubmit"
                                    @click="resubmitRequest(item)">
                                    Resubmit
                                    <i class="bi bi-send"></i>
                                </button>
                            </td>
                        </tr>

                        <tr v-if="filteredRequests.length === 0">
                            <td colspan="10" class="empty-row">
                                <i class="bi bi-inbox"></i>
                                <div>No hiring requests found.</div>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>

        <div class="modal fade" id="requestModal" tabindex="-1" ref="requestModalRef">
            <div class="modal-dialog modal-xl modal-dialog-scrollable">
                <div class="modal-content hiring-modal">
                    <div class="modal-header modal-header-blue">
                        <div>
                            <h5 class="modal-title">{{ modalTitle }}</h5>
                            <small>{{ modalSubtitle }}</small>
                        </div>
                        <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
                    </div>

                    <div class="modal-body" ref="modalBodyRef">
                        <div v-if="validationErrors.length" class="alert alert-danger">
                            <div class="fw-bold mb-1">Please fix below issue(s):</div>
                            <ul class="mb-0">
                                <li v-for="(err, index) in validationErrors" :key="index">
                                    {{ err }}
                                </li>
                            </ul>
                        </div>

                        <div class="form-section">
                            <div class="section-title">
                                <i class="bi bi-info-circle"></i>
                                Basic Request Details
                            </div>

                            <div class="row g-3">
                                <div class="col-md-3">
                                    <label class="form-label required">Hiring Budget</label>
                                    <select v-model="form.HiringBudget" class="form-select" :disabled="isViewMode">
                                        <option value="">Select</option>
                                        <option value="QEERI">QEERI</option>
                                        <option value="SRO">SRO</option>
                                    </select>
                                </div>

                                <div class="col-md-3">
                                    <label class="form-label required">Nature of Employment</label>
                                    <select v-model="form.NatureOfEmployment" class="form-select"
                                        :disabled="isViewMode">
                                        <option value="">Select</option>
                                        <option value="Indefinite">Indefinite</option>
                                        <option value="Permanent">Permanent</option>
                                        <option value="Freelancer">Freelancer</option>
                                        <option value="Individual Contributor">Individual Contributor</option>
                                    </select>
                                </div>

                                <div class="col-md-4">
                                    <label class="form-label required">Hiring Manager</label>
                                    <div class="people-picker" ref="hiringManagerPickerRef">
                                        <input v-model="hiringManagerSearch" type="text" class="form-control"
                                            :disabled="isViewMode" placeholder="Type to search manager..."
                                            @focus="showHiringManagerList = true"
                                            @input="showHiringManagerList = true" />

                                        <div v-if="showHiringManagerList" class="people-list">
                                            <div v-for="user in filteredHiringManagers" :key="user.id"
                                                class="people-item" @click="selectHiringManager(user)">
                                                <div class="people-avatar">
                                                    {{ getInitials(user.name) }}
                                                </div>
                                                <div>
                                                    <div class="people-name">{{ user.name }}</div>
                                                    <div class="people-email">{{ user.email }}</div>
                                                </div>
                                            </div>

                                            <div v-if="filteredHiringManagers.length === 0" class="people-empty">
                                                No users found
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div class="col-md-3">
                                    <label class="form-label required">Center</label>
                                    <select v-model="form.Center" class="form-select" :disabled="isViewMode">
                                        <option value="">Select</option>
                                        <option v-for="center in centers" :key="center.id" :value="center.title">
                                            {{ center.title }}
                                        </option>
                                    </select>
                                </div>

                                <div class="col-md-4">
                                    <label class="form-label required">Candidate Name</label>
                                    <input v-model="form.CandidateName" :disabled="isViewMode" type="text"
                                        class="form-control" />
                                </div>

                                <div class="col-md-4">
                                    <label class="form-label required">Candidate Position</label>
                                    <input v-model="form.CandidatePosition" :disabled="isViewMode" type="text"
                                        class="form-control" />
                                </div>

                                <div class="col-md-1">
                                    <label class="form-label">Grade</label>
                                    <input v-model="form.Grade" type="text" :disabled="isViewMode"
                                        class="form-control" />
                                </div>

                                <div class="col-md-4">
                                    <label class="form-label required">Reporting To</label>
                                    <div class="people-picker" ref="reportingToPickerRef">
                                        <input v-model="reportingToSearch" type="text" class="form-control"
                                            :disabled="isViewMode" placeholder="Type to search reporting manager..."
                                            @focus="showReportingToList = true" @input="showReportingToList = true" />

                                        <div v-if="showReportingToList" class="people-list">
                                            <div v-for="user in filteredReportingUsers" :key="user.id"
                                                class="people-item" @click="selectReportingTo(user)">
                                                <div class="people-avatar">
                                                    {{ getInitials(user.name) }}
                                                </div>
                                                <div>
                                                    <div class="people-name">{{ user.name }}</div>
                                                    <div class="people-email">{{ user.email }}</div>
                                                </div>
                                            </div>

                                            <div v-if="filteredReportingUsers.length === 0" class="people-empty">
                                                No users found
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div v-if="isIndefiniteOrPermanent" class="form-section">
                            <div class="section-title">
                                <i class="bi bi-geo-alt"></i>
                                Employment Location
                            </div>

                            <div class="row g-3">
                                <div class="col-md-4">
                                    <label class="form-label required">Hiring Local or Overseas?</label>
                                    <select v-model="form.HiringLocation" class="form-select" :disabled="isViewMode">
                                        <option value="">Select</option>
                                        <option value="Local">Local</option>
                                        <option value="Overseas">Overseas</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        <div v-if="isFreelancer" class="form-section">
                            <div class="section-title">
                                <i class="bi bi-briefcase"></i>
                                Freelancer Details
                            </div>

                            <div class="row g-3">
                                <div class="col-md-4">
                                    <label class="form-label required">Sponsor’s Project Code</label>
                                    <input v-model="form.SponsorProjectCode" type="text" class="form-control"
                                        :disabled="isViewMode" />
                                </div>

                                <div class="col-md-4">
                                    <label class="form-label required">New Position Ref. Code</label>
                                    <input v-model="form.NewPositionRefCode" type="text" class="form-control"
                                        :disabled="isViewMode" />
                                </div>

                                <div class="col-md-2">
                                    <label class="form-label required">Start Date</label>
                                    <input v-model="form.StartDate" type="date" class="form-control"
                                        :disabled="isViewMode" />
                                </div>

                                <div class="col-md-2">
                                    <label class="form-label required">End Date</label>
                                    <input v-model="form.EndDate" type="date" class="form-control"
                                        :disabled="isViewMode" />
                                </div>
                            </div>
                        </div>

                        <div v-if="form.HiringBudget === 'SRO'" class="form-section">
                            <div class="section-title">
                                <i class="bi bi-cash-coin"></i>
                                Budget Details
                            </div>

                            <div class="row g-3">
                                <div class="col-md-5">
                                    <label class="form-label required">Charge Account / Cost Account</label>
                                    <input v-model="form.ChargeAccount" type="text" class="form-control"
                                        :disabled="isViewMode" />
                                </div>
                            </div>
                        </div>

                        <div v-if="isIndividualContributor" class="form-section">
                            <div class="section-title">
                                <i class="bi bi-person-workspace"></i>
                                Individual Contributor Details
                            </div>

                            <div class="row g-3">
                                <div class="col-md-4">
                                    <label class="form-label required">Subject of the Request</label>
                                    <input v-model="form.SubjectOfRequest" type="text" class="form-control"
                                        :disabled="isViewMode" />
                                </div>

                                <div class="col-md-3">
                                    <label class="form-label required">Nationality</label>
                                    <input v-model="form.Nationality" type="text" class="form-control"
                                        :disabled="isViewMode" />
                                </div>

                                <div class="col-md-3">
                                    <label class="form-label required">Type of Request</label>
                                    <select v-model="form.TypeOfRequest" class="form-select" :disabled="isViewMode">
                                        <option value="">Select</option>
                                        <option value="New Hire">New Hire</option>
                                        <option value="Rehire">Rehire</option>
                                    </select>
                                </div>

                                <div class="col-md-2">
                                    <label class="form-label required">Work Arrangement</label>
                                    <select v-model="form.WorkArrangement" class="form-select" :disabled="isViewMode">
                                        <option value="">Select</option>
                                        <option value="Local">Local</option>
                                        <option value="Remote">Remote</option>
                                    </select>
                                </div>

                                <div class="col-md-6">
                                    <label class="form-label required">Task / Scope of Work</label>
                                    <textarea v-model="form.TaskScopeOfWork" rows="3" class="form-control"
                                        :disabled="isViewMode"></textarea>
                                </div>

                                <div class="col-md-3">
                                    <label class="form-label required">Estimated Cost</label>
                                    <input v-model="form.EstimatedCost" type="number" class="form-control"
                                        :disabled="isViewMode" />
                                </div>

                                <div class="col-md-12">
                                    <label class="form-label required">Department Justification</label>
                                    <textarea v-model="form.DepartmentJustification" rows="3" :disabled="isViewMode"
                                        class="form-control"></textarea>
                                </div>
                            </div>
                        </div>

                        <div v-if="!form.NatureOfEmployment" class="alert alert-light border mb-0">
                            Please select Nature of Employment to view required documents.
                        </div>

                        <div v-if="form.NatureOfEmployment && requiredDocuments.length" class="form-section">
                            <div class="section-title">
                                <i class="bi bi-paperclip"></i>
                                Required Documents
                            </div>

                            <div class="doc-upload-list">
                                <div v-for="doc in requiredDocuments" :key="doc.documentName" class="doc-upload-row">
                                    <div class="doc-info">
                                        <div class="doc-title">
                                            {{ doc.documentName }}
                                            <span v-if="doc.isMandatory" class="text-danger">*</span>
                                        </div>
                                        <div class="doc-subtitle">
                                            Upload document for {{ form.NatureOfEmployment }}
                                        </div>
                                    </div>

                                    <div class="doc-file-area">
                                        <template
                                            v-if="getSelectedDocFile(doc.documentName) || getExistingDocFile(doc.documentName)">
                                            <div class="selected-file-pill">
                                                <i class="bi bi-file-earmark-text"></i>

                                                <span>
                                                    {{
                                                        getSelectedDocFile(doc.documentName)?.name ||
                                                        getExistingDocFile(doc.documentName)?.fileName
                                                    }}
                                                </span>

                                                <a v-if="getExistingDocFile(doc.documentName)?.fileUrl"
                                                    :href="getExistingDocFile(doc.documentName).fileUrl" target="_blank"
                                                    class="doc-open-btn">
                                                    <i class="bi bi-box-arrow-up-right"></i>
                                                </a>

                                                <button v-if="!isViewMode" type="button" class="doc-delete-btn"
                                                    @click="removeDocumentFile(doc.documentName)">
                                                    <i class="bi bi-x-lg"></i>
                                                </button>
                                            </div>
                                        </template>

                                        <template v-else>
                                            <label v-if="!isViewMode" class="doc-upload-btn">
                                                <i class="bi bi-cloud-arrow-up"></i>
                                                Upload
                                                <input type="file" class="d-none"
                                                    :ref="el => setFileInputRef(doc.documentName, el)"
                                                    @change="handleDocumentFileChange($event, doc)" />
                                            </label>

                                            <span v-else class="text-muted small">No file uploaded</span>
                                        </template>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div v-if="isViewMode" class="form-section">
                            <div class="section-title">
                                <i class="bi bi-clock-history"></i>
                                Hiring Request Updates
                            </div>

                            <div v-if="requestUpdates.length" class="timeline-list">
                                <div v-for="update in requestUpdates" :key="update.id" class="timeline-item">
                                    <div class="timeline-icon" :class="getUpdateIconClass(update.updateType)">
                                        <i :class="getUpdateIcon(update.updateType)"></i>
                                    </div>

                                    <div class="timeline-content">
                                        <div class="timeline-header">
                                            <div>
                                                <div class="timeline-title">
                                                    {{ update.updateType }}
                                                    <span v-if="update.status" class="timeline-status">
                                                        {{ update.status }}
                                                    </span>
                                                </div>

                                                <div class="timeline-meta">
                                                    {{ update.updatedByName || update.updatedByEmail || 'System' }}
                                                    <span>•</span>
                                                    {{ update.created }}
                                                </div>
                                            </div>
                                        </div>

                                        <div class="timeline-comments">
                                            {{ update.comments || 'No comments provided.' }}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div v-else class="empty-updates">
                                <i class="bi bi-chat-left-text"></i>
                                <div>No updates available yet.</div>
                            </div>
                        </div>
                    </div>

                    <div class="modal-footer bg-light">
                        <button class="btn btn-outline-secondary" data-bs-dismiss="modal">
                            {{ isViewMode ? 'Close' : 'Cancel' }}
                        </button>

                        <template v-if="!isViewMode">
                            <button class="btn btn-outline-primary" :disabled="saving" @click="saveDraft">
                                <i class="bi bi-save me-1"></i>
                                {{ saving ? 'Saving...' : 'Save Draft' }}
                            </button>

                            <button class="btn btn-success" :disabled="saving" @click="submitRequest">
                                <i class="bi bi-send me-1"></i>
                                {{ saving ? 'Submitting...' : 'Submit Request' }}
                            </button>
                        </template>
                    </div>

                    <div v-if="saving" class="modal-processing-overlay">
                        <div class="processing-box">
                            <div class="spinner-border text-primary mb-3"></div>
                            <div class="processing-title">
                                Processing Request
                            </div>
                            <div class="processing-text">
                                {{ savingMessage }}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <div v-if="toast.show" class="app-toast" :class="toast.type === 'success' ? 'toast-success' : 'toast-error'">
            <div class="toast-icon">
                <i class="bi"
                    :class="toast.type === 'success' ? 'bi-check-circle-fill' : 'bi-exclamation-triangle-fill'"></i>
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
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

import hiringRequestService from '../../services/hiringRequestService'
import spRestService from '../../services/spRestService'
import appSettings from '../../config/appSettings'

import { Modal } from 'bootstrap'

const route = useRoute()

const savingMessage = ref('')

const searchText = ref('')
const selectedStatus = ref('')
const selectedNature = ref('')
const activeTab = ref('all')

const requestModalRef = ref(null)
const modalTitle = ref('Hiring Request')
const modalSubtitle = ref('')
const selectedItem = ref(null)

const validationErrors = ref([])

const selectedDocuments = ref([])
const fileInputRefs = ref({})

const form = ref(getEmptyForm())

const hiringManagers = ref([])
const reportingUsers = ref([])

const hiringManagerSearch = ref('')
const reportingToSearch = ref('')

const showHiringManagerList = ref(false)
const showReportingToList = ref(false)

const hiringManagerPickerRef = ref(null)
const reportingToPickerRef = ref(null)

const requiredDocuments = ref([])

const existingDocuments = ref([])

const centers = ref([])

const modalBodyRef = ref(null)

const requestUpdates = ref([])

const modalMode = ref('create')

watch(
    () => form.value.NatureOfEmployment,
    async (nature) => {
        requiredDocuments.value = []

        if (!nature) return

        const query =
            `?$filter=NatureOfEmployment eq '${nature}' and IsActive eq 1` +
            `&$orderby=SortOrder asc`

        const data = await spRestService.getItems(
            appSettings.lists.hiringDocumentMatrix,
            query
        )

        requiredDocuments.value = data.map(x => ({
            documentName: x.DocumentName || x.Title,
            isMandatory: x.IsMandatory === true
        }))
    }
)

const toast = ref({
    show: false,
    type: 'success',
    title: '',
    message: ''
})

const isIndefiniteOrPermanent = computed(() =>
    ['Indefinite', 'Permanent'].includes(form.value.NatureOfEmployment)
)

const isFreelancer = computed(() =>
    form.value.NatureOfEmployment === 'Freelancer'
)

const isIndividualContributor = computed(() =>
    form.value.NatureOfEmployment === 'Individual Contributor'
)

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

function getUpdateIcon(type) {
    switch (type) {
        case 'HR Update':
            return 'bi bi-person-check'
        case 'Finance Update':
            return 'bi bi-cash-coin'
        case 'Returned':
            return 'bi bi-arrow-return-left'
        case 'Completion':
            return 'bi bi-check-circle'
        case 'Status Update':
            return 'bi bi-arrow-repeat'
        default:
            return 'bi bi-info-circle'
    }
}

function getUpdateIconClass(type) {
    switch (type) {
        case 'HR Update':
            return 'timeline-blue'
        case 'Finance Update':
            return 'timeline-orange'
        case 'Returned':
            return 'timeline-red'
        case 'Completion':
            return 'timeline-green'
        case 'Status Update':
            return 'timeline-purple'
        default:
            return 'timeline-gray'
    }
}

function scrollModalToTop() {
    if (modalBodyRef.value) {
        modalBodyRef.value.scrollTo({
            top: 0,
            behavior: 'smooth'
        })
    }
}

function getExistingDocFile(documentName) {
    return existingDocuments.value.find(x => x.documentName === documentName) || null
}

function setFileInputRef(documentName, el) {
    if (el) {
        fileInputRefs.value[documentName] = el
    }
}

function handleDocumentFileChange(event, doc) {
    const file = event.target.files?.[0]

    if (!file) return

    const existingIndex = selectedDocuments.value.findIndex(
        x => x.documentName === doc.documentName
    )

    const item = {
        documentName: doc.documentName,
        natureOfEmployment: form.value.NatureOfEmployment,
        isMandatory: doc.isMandatory,
        file
    }

    if (existingIndex >= 0) {
        selectedDocuments.value.splice(existingIndex, 1, item)
    } else {
        selectedDocuments.value.push(item)
    }

    event.target.value = ''
}

function getSelectedDocFile(documentName) {
    return selectedDocuments.value.find(x => x.documentName === documentName)?.file || null
}

function removeDocumentFile(documentName) {
    selectedDocuments.value = selectedDocuments.value.filter(
        x => x.documentName !== documentName
    )

    existingDocuments.value = existingDocuments.value.filter(
        x => x.documentName !== documentName
    )

    if (fileInputRefs.value[documentName]) {
        fileInputRefs.value[documentName].value = ''
    }
}

function isDocumentUploaded(documentName) {
    return (
        selectedDocuments.value.some(x => x.documentName === documentName) ||
        existingDocuments.value.some(x => x.documentName === documentName)
    )
}

function getEmptyForm() {
    return {
        HiringBudget: '',
        NatureOfEmployment: '',
        HiringManagerName: '',
        HiringManagerEmail: '',
        HiringManagerLoginName: '',
        Center: '',
        CandidateName: '',
        CandidatePosition: '',
        HiringLocation: '',
        SponsorProjectCode: '',
        Grade: '',
        ReportingTo: '',
        ReportingToEmail: '',
        ReportingToLoginName: '',
        StartDate: '',
        EndDate: '',
        ChargeAccount: '',
        NewPositionRefCode: '',
        SubjectOfRequest: '',
        Nationality: '',
        TypeOfRequest: '',
        TaskScopeOfWork: '',
        EstimatedCost: '',
        WorkArrangement: '',
        DepartmentJustification: '',

        HiringManagerId: null,
        ReportingToId: null,
    }
}

function handleFiles(event) {
    selectedFiles.value = Array.from(event.target.files || [])
}

function validateForm(isDraft = false) {
    validationErrors.value = []

    if (isDraft) {
        return true
    }

    if (!form.value.HiringBudget) validationErrors.value.push('Hiring Budget is required.')
    if (!form.value.NatureOfEmployment) validationErrors.value.push('Nature of Employment is required.')
    if (!form.value.HiringManagerName) validationErrors.value.push('Hiring Manager is required.')
    if (!form.value.Center) validationErrors.value.push('Center is required.')
    if (!form.value.CandidateName) validationErrors.value.push('Candidate Name is required.')
    if (!form.value.CandidatePosition) validationErrors.value.push('Candidate Position is required.')
    if (!form.value.ReportingTo) validationErrors.value.push('Reporting To is required.')

    if (isIndefiniteOrPermanent.value && !form.value.HiringLocation) {
        validationErrors.value.push('Hiring Local or Overseas is required.')
    }

    if (isFreelancer.value) {
        if (!form.value.SponsorProjectCode) validationErrors.value.push('Sponsor’s Project Code is required.')
        if (!form.value.NewPositionRefCode) validationErrors.value.push('New Position Ref. Code is required.')
        if (!form.value.StartDate) validationErrors.value.push('Start Date is required.')
        if (!form.value.EndDate) validationErrors.value.push('End Date is required.')

        if (form.value.StartDate && form.value.EndDate && form.value.EndDate < form.value.StartDate) {
            validationErrors.value.push('End Date cannot be before Start Date.')
        }
    }

    if (form.value.HiringBudget === 'SRO' && !form.value.ChargeAccount) {
        validationErrors.value.push('Charge Account / Cost Account is required for SRO budget.')
    }

    if (isIndividualContributor.value) {
        if (!form.value.SubjectOfRequest) validationErrors.value.push('Subject of the Request is required.')
        if (!form.value.Nationality) validationErrors.value.push('Nationality is required.')
        if (!form.value.TypeOfRequest) validationErrors.value.push('Type of Request is required.')
        if (!form.value.TaskScopeOfWork) validationErrors.value.push('Task / Scope of Work is required.')
        if (!form.value.EstimatedCost) validationErrors.value.push('Estimated Cost is required.')
        if (!form.value.WorkArrangement) validationErrors.value.push('Work Arrangement is required.')
        if (!form.value.DepartmentJustification) validationErrors.value.push('Department Justification is required.')
    }

    const missingDocs = requiredDocuments.value
        .filter(x => x.isMandatory)
        .filter(x => !isDocumentUploaded(x.documentName))

    if (missingDocs.length) {
        validationErrors.value.push(
            'Missing mandatory document(s): ' +
            missingDocs.map(x => x.documentName).join(', ')
        )
    }

    if (validationErrors.value.length > 0) {
        scrollModalToTop()
        return false
    }

    return true
}

function handleClickOutside(event) {
    if (
        hiringManagerPickerRef.value &&
        !hiringManagerPickerRef.value.contains(event.target)
    ) {
        showHiringManagerList.value = false
    }

    if (
        reportingToPickerRef.value &&
        !reportingToPickerRef.value.contains(event.target)
    ) {
        showReportingToList.value = false
    }
}

async function loadRequestUpdates(requestNo) {
    if (!requestNo) {
        requestUpdates.value = []
        return
    }

    try {
        const query =
            `?$select=Id,Title,HiringRequest,RequestNo,UpdateType,Status,Comments,UpdatedByEmail,UpdatedByName,Created` +
            `&$filter=RequestNo eq '${requestNo}'` +
            `&$orderby=Created desc`

        const data = await spRestService.getItems(
            appSettings.lists.hiringRequestUpdates,
            query
        )

        requestUpdates.value = data.map(x => ({
            id: x.Id,
            updateType: x.UpdateType || '',
            status: x.Status || '',
            comments: x.Comments || '',
            updatedByEmail: x.UpdatedByEmail || '',
            updatedByName: x.UpdatedByName || '',
            created: formatDateTime(x.Created)
        }))
    } catch (error) {
        console.error('Update history load error', error)
        requestUpdates.value = []
    }
}

function formatDateTime(value) {
    if (!value) return ''
    const d = new Date(value)
    if (Number.isNaN(d.getTime())) return ''

    return d.toLocaleString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    })
}

async function uploadSelectedDocuments(requestId, requestNo) {
    if (!selectedDocuments.value.length) return

    for (const doc of selectedDocuments.value) {
        const uploadedFile = await spRestService.uploadFileToLibrary(
            appSettings.libraries.hiringRequestDocuments,
            requestNo,
            doc.file
        )

        await spRestService.updateDocumentMetadata(
            appSettings.libraries.hiringRequestDocuments,
            uploadedFile,
            {
                HiringRequest: Number(requestId),
                RequestNo: requestNo,
                DocumentName: doc.documentName,
                NatureOfEmployment: doc.natureOfEmployment,
                IsMandatory: doc.isMandatory
            }
        )
    }
}

async function loadExistingDocuments(requestNo) {
    if (!requestNo) {
        existingDocuments.value = []
        return
    }

    const query =
        `?$select=Id,Title,FileLeafRef,FileRef,RequestNo,DocumentName,NatureOfEmployment,IsMandatory,HiringRequest` +
        `&$filter=RequestNo eq '${requestNo}'`

    const data = await spRestService.getItems(
        appSettings.libraries.hiringRequestDocuments,
        query
    )

    existingDocuments.value = data.map(x => ({
        id: x.Id,
        fileName: x.FileLeafRef || x.Title,
        fileUrl: x.FileRef,
        requestNo: x.RequestNo,
        documentName: x.DocumentName || '',
        natureOfEmployment: x.NatureOfEmployment || '',
        isMandatory: x.IsMandatory === true
    }))
}

async function saveDraft() {



    if (!validateForm(true)) return

    saving.value = true
    savingMessage.value = 'Saving draft request. Please wait...'

    try {
        saving.value = true

        const requestNo = selectedItem.value?.RequestNo || await generateRequestNo()

        const payload = buildPayload({
            requestNo,
            status: 'Draft',
            stage: 'DRAFT',
            currentApproverEmail: currentUser.value?.Email || ''
        })

        let savedItem

        if (selectedItem.value?.Id) {
            await hiringRequestService.update(selectedItem.value.Id, payload)
            savedItem = { Id: selectedItem.value.Id, RequestNo: requestNo }
        } else {
            savedItem = await hiringRequestService.create(payload)
        }

        closeModal()
        await loadMyRequests()

        showToast('success', 'Draft Saved', 'Hiring request draft has been saved successfully.')
    } catch (error) {
        console.error('Save draft error', error)
        showToast('error', 'Save Failed', 'Unable to save draft. Please try again.')
    } finally {
        saving.value = false
        savingMessage.value = ''
    }
}

async function submitRequest() {
    if (!validateForm(false)) return

    saving.value = true
    savingMessage.value = 'Submitting hiring request and uploading documents. Please wait...'

    try {
        saving.value = true

        const requestNo = selectedItem.value?.RequestNo || await generateRequestNo()
        const hrEmail = systemConfig.value.HR_FOCALPOINT

        const payload = buildPayload({
            requestNo,
            status: 'Submitted',
            stage: 'HR_FOCAL_REVIEW',
            currentApproverEmail: hrEmail
        })

        let savedItem

        if (selectedItem.value?.Id) {
            await hiringRequestService.update(selectedItem.value.Id, payload)
            savedItem = { Id: selectedItem.value.Id, RequestNo: requestNo }
        } else {
            savedItem = await hiringRequestService.create(payload)
        }

        await uploadSelectedDocuments(savedItem.Id, requestNo)

        await addRequestHistory({
            requestId: savedItem.Id,
            requestNo,
            updateType: 'Status Update',
            status: 'Submitted',
            comments: selectedItem.value?.RequestStatus === 'Returned'
                ? 'Request resubmitted by requestor.'
                : 'Request submitted by requestor.'
        })

        await createEmailNotification({
            to: hrEmail,
            cc: currentUser.value?.Email,
            subject: `New Hiring Request Submitted - ${requestNo}`,
            body: buildSubmitEmailBody(requestNo),
            requestNo,
            notificationType: 'Request Submitted'
        })

        closeModal()
        await loadMyRequests()

        showToast('success', 'Request Submitted', 'Hiring request has been submitted to HR Focalpoint.')
    } catch (error) {
        console.error('Submit error', error)
        showToast('error', 'Submit Failed', 'Unable to submit request. Please try again.')
    } finally {
        saving.value = false
        savingMessage.value = ''
    }
}

async function addRequestHistory({ requestId, requestNo, updateType, status, comments }) {
    const listName = appSettings.lists.hiringRequestUpdates
    const userEmail = currentUser.value?.Email || ''
    const userName = currentUser.value?.Title || currentUser.value?.LoginName || ''

    await spRestService.addItem(listName, {
        Title: `${requestNo} - ${updateType}`,
        HiringRequest: Number(requestId),
        RequestNo: requestNo,
        UpdateType: updateType,
        Status: status,
        Comments: comments,
        UpdatedByEmail: userEmail,
        UpdatedByName: userName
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
        // NotificationType: notificationType,
        IsSent: false
    })
}

const requests = ref([])
const loading = ref(false)
const saving = ref(false)
const currentUser = ref(null)
const systemConfig = ref({
    HR_FOCALPOINT: '',
    HR_MANAGER: '',
    FINANCE_TEAM: ''
})


const filteredHiringManagers = computed(() => {
    const s = hiringManagerSearch.value.toLowerCase()

    return hiringManagers.value.filter(x =>
        x.name.toLowerCase().includes(s) ||
        x.email.toLowerCase().includes(s)
    )
})

const filteredReportingUsers = computed(() => {
    const s = reportingToSearch.value.toLowerCase()

    return reportingUsers.value.filter(x =>
        x.name.toLowerCase().includes(s) ||
        x.email.toLowerCase().includes(s)
    )
})

const totalCount = computed(() => requests.value.length)

const inProgressCount = computed(() =>
    requests.value.filter(x =>
        ['Submitted', 'HR Review', 'Finance Review', 'Finance Completed', 'HR Processing'].includes(x.RequestStatus)
    ).length
)

const returnedCount = computed(() =>
    requests.value.filter(x => x.RequestStatus === 'Returned').length
)

const completedCount = computed(() =>
    requests.value.filter(x => x.RequestStatus === 'Hiring Completed').length
)

const isViewMode = computed(() => modalMode.value === 'view')

const filteredRequests = computed(() => {
    let data = [...requests.value]

    if (activeTab.value === 'pending') {
        data = data.filter(x => !['Hiring Completed', 'Returned'].includes(x.RequestStatus))
    }

    if (activeTab.value === 'returned') {
        data = data.filter(x => x.RequestStatus === 'Returned')
    }

    if (activeTab.value === 'completed') {
        data = data.filter(x => x.RequestStatus === 'Hiring Completed')
    }

    if (selectedStatus.value) {
        data = data.filter(x => x.RequestStatus === selectedStatus.value)
    }

    if (selectedNature.value) {
        data = data.filter(x => x.NatureOfEmployment === selectedNature.value)
    }

    if (searchText.value) {
        const s = searchText.value.toLowerCase()
        data = data.filter(x =>
            String(x.RequestNo || '').toLowerCase().includes(s) ||
            String(x.CandidateName || '').toLowerCase().includes(s) ||
            String(x.CandidatePosition || '').toLowerCase().includes(s)
        )
    }

    return data
})

function closeModal() {
    const modal = Modal.getInstance(requestModalRef.value)
    if (modal) modal.hide()
}

function buildSubmitEmailBody(requestNo) {
    return `
A new hiring request has been submitted.

Request No: ${requestNo}
Candidate: ${form.value.CandidateName}
Position: ${form.value.CandidatePosition}
Nature of Employment: ${form.value.NatureOfEmployment}
Hiring Budget: ${form.value.HiringBudget}

Please review and take necessary action.
`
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

function selectHiringManager(user) {
    form.value.HiringManagerId = user.id
    form.value.HiringManagerName = user.name
    form.value.HiringManagerEmail = user.email
    hiringManagerSearch.value = user.name
    showHiringManagerList.value = false
}

function selectReportingTo(user) {
    form.value.ReportingToId = user.id
    form.value.ReportingTo = user.name
    form.value.ReportingToEmail = user.email
    reportingToSearch.value = user.name
    showReportingToList.value = false
}
function buildPayload({ requestNo, status, stage, currentApproverEmail }) {
    const userEmail = currentUser.value?.Email || currentUser.value?.email || ''

    return {
        Title:
            form.value.CandidateName || form.value.CandidatePosition
                ? `${form.value.CandidateName || ''} - ${form.value.CandidatePosition || ''}`
                : `Draft Hiring Request - ${requestNo}`,

        RequestNo: requestNo,
        HiringBudget: form.value.HiringBudget || null,
        NatureOfEmployment: form.value.NatureOfEmployment || null,

        HiringManagerId: form.value.HiringManagerId || null,
        HiringManagerEmail: form.value.HiringManagerEmail || '',

        Center: form.value.Center || '',
        CandidateName: form.value.CandidateName || '',
        CandidatePosition: form.value.CandidatePosition || '',
        HiringLocation: form.value.HiringLocation || null,
        SponsorProjectCode: form.value.SponsorProjectCode || '',
        Grade: form.value.Grade || '',

        ReportingToId: form.value.ReportingToId || null,
        ReportingToEmail: form.value.ReportingToEmail || '',

        StartDate: form.value.StartDate || null,
        EndDate: form.value.EndDate || null,
        ChargeAccount: form.value.ChargeAccount || '',
        NewPositionRefCode: form.value.NewPositionRefCode || '',
        SubjectOfRequest: form.value.SubjectOfRequest || '',
        Nationality: form.value.Nationality || '',
        TypeOfRequest: form.value.TypeOfRequest || null,
        TaskScopeOfWork: form.value.TaskScopeOfWork || '',
        EstimatedCost: form.value.EstimatedCost ? Number(form.value.EstimatedCost) : null,
        WorkArrangement: form.value.WorkArrangement || null,
        DepartmentJustification: form.value.DepartmentJustification || '',

        RequestStatus: status,
        CurrentStage: stage,
        CurrentApproverEmail: currentApproverEmail || '',

        HRFocalPointEmail: systemConfig.value.HR_FOCALPOINT || '',
        HRManagerEmail: systemConfig.value.HR_MANAGER || '',
        FinanceTeamEmail: systemConfig.value.FINANCE_TEAM || '',

        RequestorEmail: userEmail,
        IsDeleted: false,
        SubmittedDate: status === 'Submitted' ? new Date().toISOString() : null,
        RequestorName: currentUser.value?.Title || '',
        CurrentApproverName:
            status === 'Draft'
                ? ''
                : getApproverNameByStage(stage),
    }
}

function getApproverNameByStage(stage) {
    if (stage === 'HR_FOCAL_REVIEW') return 'HR Focalpoint'
    if (stage === 'FINANCE_REVIEW') return 'Finance Team'
    if (stage === 'RETURNED_TO_REQUESTOR') return currentUser.value?.Title || 'Requestor'
    if (stage === 'HR_PROCESSING') return 'HR Focalpoint'

    return ''
}

function openModal() {
    const modal = new Modal(requestModalRef.value)
    modal.show()
}

function openNewRequest() {
    modalMode.value = 'create'
    selectedItem.value = null
    form.value = getEmptyForm()
    selectedDocuments.value = []
    existingDocuments.value = []
    fileInputRefs.value = {}
    validationErrors.value = []
    hiringManagerSearch.value = ''
    reportingToSearch.value = ''
    modalTitle.value = 'New Hiring Request'
    modalSubtitle.value = 'Submit a new hiring request'
    openModal()
}


async function viewRequest(item) {
    modalMode.value = 'view'
    modalMode.value = 'view'
    selectedItem.value = item
    form.value = {
        ...getEmptyForm(),
        ...item
    }

    hiringManagerSearch.value = form.value.HiringManagerName || ''
    reportingToSearch.value = form.value.ReportingTo || ''

    selectedDocuments.value = []
    existingDocuments.value = []
    requestUpdates.value = []
    validationErrors.value = []

    modalTitle.value = 'View Hiring Request'
    modalSubtitle.value = item.RequestNo

    await loadExistingDocuments(item.RequestNo)
    await loadRequestUpdates(item.RequestNo)

    openModal()
}

async function editRequest(item) {
    modalMode.value = 'edit'
    selectedItem.value = item
    form.value = {
        ...getEmptyForm(),
        ...item
    }
    hiringManagerSearch.value = form.value.HiringManagerName || ''
    reportingToSearch.value = form.value.ReportingTo || ''
    selectedDocuments.value = []
    fileInputRefs.value = {}
    validationErrors.value = []
    modalTitle.value = 'Edit Hiring Request'
    modalSubtitle.value = item.RequestNo

    await loadExistingDocuments(item.RequestNo)

    openModal()
}

async function generateRequestNo() {
    const year = new Date().getFullYear()
    const listName = appSettings.lists.hiringRequestSequence

    const query =
        `?$filter=Title eq 'HiringRequest' and Year eq ${year}&$top=1`

    let items = await spRestService.getItems(listName, query)

    let sequenceItem

    if (!items.length) {
        sequenceItem = await spRestService.addItem(listName, {
            Title: 'HiringRequest',
            Prefix: 'HR',
            Year: year,
            CurrentNumber: 0
        })
    } else {
        sequenceItem = items[0]
    }

    const nextNumber = Number(sequenceItem.CurrentNumber || 0) + 1

    await spRestService.updateItem(listName, sequenceItem.Id, {
        CurrentNumber: nextNumber
    })

    return `HR-${year}-${String(nextNumber).padStart(4, '0')}`
}

async function resubmitRequest(item) {
    modalMode.value = 'resubmit'
    selectedItem.value = item
    form.value = {
        ...getEmptyForm(),
        ...item
    }
    hiringManagerSearch.value = form.value.HiringManagerName || ''
    reportingToSearch.value = form.value.ReportingTo || ''
    selectedDocuments.value = []
    fileInputRefs.value = {}
    validationErrors.value = []
    modalTitle.value = 'Resubmit Hiring Request'
    modalSubtitle.value = item.RequestNo

    await loadExistingDocuments(item.RequestNo)
    openModal()
}

function refreshData() {
    loadMyRequests()
}

function canEdit(item) {
    return ['Draft', 'Returned'].includes(item.RequestStatus)
}

function getStatusClass(status) {
    switch (status) {
        case 'Submitted':
        case 'HR Review':
            return 'status-blue'
        case 'Finance Review':
        case 'HR Processing':
            return 'status-orange'
        case 'Returned':
            return 'status-red'
        case 'Finance Completed':
            return 'status-purple'
        case 'Hiring Completed':
            return 'status-green'
        default:
            return 'status-gray'
    }
}
function formatDate(dateValue) {
    if (!dateValue) return ''
    const d = new Date(dateValue)
    if (Number.isNaN(d.getTime())) return ''
    return d.toISOString().split('T')[0]
}

function formatDateForInput(dateValue) {
    if (!dateValue) return ''
    const d = new Date(dateValue)
    if (Number.isNaN(d.getTime())) return ''
    return d.toISOString().split('T')[0]
}

async function initPage() {
    try {
        loading.value = true

        currentUser.value = await spRestService.getCurrentUser()
        await loadSystemConfig()
        await loadPeopleDropdowns()
        await loadCenters()
        await loadMyRequests()
    } catch (error) {
        console.error('Init error', error)
        alert('Failed to load page data.')
    } finally {
        loading.value = false
    }
}

async function loadCenters() {
    const listName = appSettings.lists.centers
    const query = `?$select=Id,Title`

    const data = await spRestService.getItems(
        listName,
        query,
        appSettings.masterSiteUrl
    )

    centers.value = data.map(x => ({
        id: x.Id,
        title: x.Title
    }))
}

async function loadMyRequests() {
    const email = currentUser.value?.Email || currentUser.value?.email

    if (!email) {
        requests.value = []
        return
    }

    const data = await hiringRequestService.getRequesterRequests(email)

    requests.value = data.map(mapRequestItem)
}

async function loadPeopleDropdowns() {
    const managers = await spRestService.getUsersFromGroup(appSettings.groups.hiringManagers)
    const reporting = await spRestService.getUsersFromGroup(appSettings.groups.reportingToUsers)

    hiringManagers.value = managers.map(mapSpUser)
    reportingUsers.value = reporting.map(mapSpUser)
}

function mapSpUser(user) {
    return {
        id: user.Id,
        name: user.Title,
        email: user.Email,
        loginName: user.LoginName
    }
}

function mapRequestItem(item) {
    const status = item.RequestStatus || ''

    const pendingWith =
        status === 'Draft'
            ? '-'
            : item.CurrentApproverName || item.CurrentApproverEmail || '-'


    return {
        Id: item.Id,
        RequestNo: item.RequestNo || '',
        CandidateName: item.CandidateName || '',
        CandidatePosition: item.CandidatePosition || '',
        NatureOfEmployment: item.NatureOfEmployment || '',
        HiringBudget: item.HiringBudget || '',
        RequestStatus: status,
        CurrentStage: item.CurrentStage || '',
        PendingWith: pendingWith,
        CurrentApproverEmail: status === 'Draft' ? '' : item.CurrentApproverEmail || '',
        Modified: formatDate(item.Modified),

        HiringManagerId: item.HiringManagerId || null,
        HiringManagerName: item.HiringManager?.Title || '',
        HiringManagerEmail: item.HiringManagerEmail || '',

        Center: item.Center || '',
        HiringLocation: item.HiringLocation || '',
        SponsorProjectCode: item.SponsorProjectCode || '',
        Grade: item.Grade || '',

        ReportingToId: item.ReportingToId || null,
        ReportingTo: item.ReportingTo?.Title || '',
        ReportingToEmail: item.ReportingToEmail || '',

        HRComments: item.HRComments || '',
        ReturnComments: item.HRComments || '',

        StartDate: formatDateForInput(item.StartDate),
        EndDate: formatDateForInput(item.EndDate),
        ChargeAccount: item.ChargeAccount || '',
        NewPositionRefCode: item.NewPositionRefCode || '',
        SubjectOfRequest: item.SubjectOfRequest || '',
        Nationality: item.Nationality || '',
        TypeOfRequest: item.TypeOfRequest || '',
        TaskScopeOfWork: item.TaskScopeOfWork || '',
        EstimatedCost: item.EstimatedCost || '',
        WorkArrangement: item.WorkArrangement || '',
        DepartmentJustification: item.DepartmentJustification || '',
        RequestorName: item.RequestorName || '',
        CurrentApproverName:
            item.RequestStatus === 'Draft'
                ? '-'
                : item.CurrentApproverName || item.CurrentApproverEmail || '-',
    }
}

async function loadSystemConfig() {
    const listName = appSettings.lists.hiringSystemConfig

    const query = `?$filter=IsActive eq 1`

    const data = await spRestService.getItems(listName, query)

    const config = {}

    data.forEach(item => {
        config[item.ConfigKey] = item.ConfigValue || ''
    })

    systemConfig.value = {
        HR_FOCALPOINT: config.HR_FOCALPOINT || '',
        HR_MANAGER: config.HR_MANAGER || '',
        FINANCE_TEAM: config.FINANCE_TEAM || ''
    }
}

onMounted(async () => {
    document.addEventListener('mousedown', handleClickOutside)

    await initPage()

    if (route.query.tab === 'returned') {
        activeTab.value = 'returned'
    }

    if (route.query.new === '1') {
        openNewRequest()
    }
})

onBeforeUnmount(() => {
    document.removeEventListener('mousedown', handleClickOutside)
})
</script>