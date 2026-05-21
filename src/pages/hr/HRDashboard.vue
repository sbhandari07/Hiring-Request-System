<template>


    <div v-if="!accessChecked" class="table-loading">
        <div class="spinner-border spinner-border-sm me-2"></div>
        Checking access...
    </div>

    <div v-else-if="!hasHRAccess" class="access-denied-card">
        <div class="access-denied-icon">
            <i class="bi bi-shield-lock"></i>
        </div>
        <h4>Access Restricted</h4>
        <p>You do not have permission to access the HR Dashboard.</p>
    </div>

    <div v-else class="hr-dashboard-page">
        <!-- existing HR dashboard content -->


        <!-- Page Header -->
        <div class="request-page-header">
            <div>
                <h3 class="request-page-title">
                    <i class="bi bi-person-workspace"></i>
                    HR Dashboard
                </h3>
                <p>Manage hiring requests, reviews and status updates</p>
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
            <div class="col-xl-3 col-md-6">
                <div class="metric-card metric-blue">
                    <div class="metric-icon">
                        <i class="bi bi-hourglass-split"></i>
                    </div>
                    <div>
                        <div class="metric-label">Pending Actions</div>
                        <div class="metric-value">{{ pendingCount }}</div>
                    </div>
                </div>
            </div>

            <div class="col-xl-3 col-md-6">
                <div class="metric-card metric-orange">
                    <div class="metric-icon">
                        <i class="bi bi-arrow-repeat"></i>
                    </div>
                    <div>
                        <div class="metric-label">With Finance</div>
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

        <!-- Filters -->
        <div class="filter-card">
            <div class="row g-3">
                <div class="col-lg-6">
                    <div class="search-box">
                        <i class="bi bi-search"></i>
                        <input v-model="searchText" type="text"
                            placeholder="Search by request no, candidate, position, requestor..." />
                    </div>
                </div>

                <div class="col-lg-2">
                    <select v-model="selectedStatus" class="form-select modern-select">
                        <option value="">All Status</option>
                        <option v-for="status in statuses" :key="status" :value="status">
                            {{ status }}
                        </option>
                    </select>
                </div>

                <div class="col-lg-2">
                    <select v-model="selectedNature" class="form-select modern-select">
                        <option value="">All Nature</option>
                        <option v-for="nature in natures" :key="nature" :value="nature">
                            {{ nature }}
                        </option>
                    </select>
                </div>

                <div class="col-lg-2">
                    <select v-model="activeTab" class="form-select modern-select">
                        <option value="pending">Pending Actions</option>
                        <option value="progress">With Finance</option>
                        <option value="returned">Returned</option>
                        <option value="completed">Completed</option>
                    </select>
                </div>
            </div>
        </div>

        <!-- Table Card -->
        <div class="request-card">
            <!-- Tabs -->
            <div class="request-tabs">
                <button :class="{ active: activeTab === 'pending' }" @click="activeTab = 'pending'">
                    <i class="bi bi-hourglass-split"></i>
                    Pending Actions
                </button>

                <button :class="{ active: activeTab === 'progress' }" @click="activeTab = 'progress'">
                    <i class="bi bi-arrow-repeat"></i>
                    With Finance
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

            <div v-if="loading" class="table-loading">
                <div class="spinner-border spinner-border-sm me-2"></div>
                Loading hiring requests...
            </div>

            <div v-else class="table-wrap">
                <table class="table request-table hr-request-table mb-0">
                    <thead>
                        <tr>
                            <th>Request No</th>
                            <th>Candidate</th>
                            <th>Position</th>
                            <th>Nature of Employment</th>
                            <th>Budget</th>
                            <th>Requestor</th>
                            <th>Status</th>
                            <th>Pending With</th>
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
                                    <div class="user-avatar">
                                        {{ getInitials(item.RequestorName) }}
                                    </div>

                                    <div>
                                        <div class="user-name">
                                            {{ item.RequestorName }}
                                        </div>

                                        <div class="user-email">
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

                            <td>
                                <span class="pending-pill">
                                    {{ item.CurrentApproverName || '-' }}
                                </span>
                            </td>
                            <td>{{ item.Modified }}</td>

                            <td class="text-end">
                                <div class="action-menu">
                                    <!-- Always View -->
                                    <button class="btn-icon" title="View" @click="viewRequest(item)">
                                        <i class="bi bi-eye"></i>
                                    </button>

                                    <!-- Submitted: HR Acceptance only -->
                                    <button v-if="item.RequestStatus === 'Submitted'" class="action-btn success"
                                        @click="openHRAcceptance(item)">
                                        <i class="bi bi-person-check"></i>
                                        HR Acceptance
                                    </button>

                                    <!-- Update always available -->
                                    <button class="action-btn primary" @click="openStatusUpdate(item)">
                                        <i class="bi bi-chat-left-text"></i>
                                        Update
                                    </button>

                                    <!-- After accepted / HR processing -->
                                    <template
                                        v-if="['HR Processing', 'Finance Completed'].includes(item.RequestStatus)">
                                        <button class="action-btn warning" @click="sendToFinance(item)">
                                            <i class="bi bi-cash-coin"></i>
                                            Send to Finance
                                        </button>

                                        <button class="action-btn outline-success" @click="markCompleted(item)">
                                            <i class="bi bi-flag"></i>
                                            Complete
                                        </button>
                                    </template>
                                </div>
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

    </div>


    <!-- HR Action Modal Placeholder -->
    <div class="modal fade" id="hrActionModal" tabindex="-1" ref="actionModalRef">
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
                    <div v-if="modalMode === 'view' && viewItem" class="view-request-wrapper">
                        <div class="view-section">
                            <div class="view-section-title">
                                <i class="bi bi-info-circle"></i>
                                Request Details
                            </div>

                            <div class="view-grid">
                                <div class="view-item">
                                    <label>Request No</label>
                                    <div>{{ viewItem.RequestNo || '-' }}</div>
                                </div>

                                <div class="view-item">
                                    <label>Status</label>
                                    <div>
                                        <span class="status-pill" :class="getStatusClass(viewItem.RequestStatus)">
                                            <span></span>
                                            {{ viewItem.RequestStatus || '-' }}
                                        </span>
                                    </div>
                                </div>

                                <div class="view-item">
                                    <label>Nature of Employment</label>
                                    <div>{{ viewItem.NatureOfEmployment || '-' }}</div>
                                </div>

                                <div class="view-item">
                                    <label>Hiring Budget</label>
                                    <div>{{ viewItem.HiringBudget || '-' }}</div>
                                </div>

                                <div class="view-item">
                                    <label>Center</label>
                                    <div>{{ viewItem.Center || '-' }}</div>
                                </div>

                                <div class="view-item">
                                    <label>Grade</label>
                                    <div>{{ viewItem.Grade || '-' }}</div>
                                </div>
                            </div>
                        </div>

                        <div class="view-section">
                            <div class="view-section-title">
                                <i class="bi bi-person-badge"></i>
                                Candidate Details
                            </div>

                            <div class="view-grid">
                                <div class="view-item">
                                    <label>Candidate Name</label>
                                    <div>{{ viewItem.CandidateName || '-' }}</div>
                                </div>

                                <div class="view-item">
                                    <label>Candidate Position</label>
                                    <div>{{ viewItem.CandidatePosition || '-' }}</div>
                                </div>

                                <div class="view-item">
                                    <label>Hiring Manager</label>
                                    <div>{{ viewItem.HiringManagerName || viewItem.HiringManagerEmail || '-' }}
                                    </div>
                                </div>

                                <div class="view-item">
                                    <label>Reporting To</label>
                                    <div>{{ viewItem.ReportingTo || viewItem.ReportingToEmail || '-' }}</div>
                                </div>
                            </div>
                        </div>

                        <div v-if="['Indefinite', 'Permanent'].includes(viewItem.NatureOfEmployment)"
                            class="view-section">
                            <div class="view-section-title">
                                <i class="bi bi-geo-alt"></i>
                                Employment Location
                            </div>

                            <div class="view-grid">
                                <div class="view-item">
                                    <label>Hiring Local or Overseas?</label>
                                    <div>{{ viewItem.HiringLocation || '-' }}</div>
                                </div>
                            </div>
                        </div>

                        <div v-if="viewItem.NatureOfEmployment === 'Freelancer'" class="view-section">
                            <div class="view-section-title">
                                <i class="bi bi-briefcase"></i>
                                Freelancer Details
                            </div>

                            <div class="view-grid">
                                <div class="view-item">
                                    <label>Sponsor Project Code</label>
                                    <div>{{ viewItem.SponsorProjectCode || '-' }}</div>
                                </div>

                                <div class="view-item">
                                    <label>New Position Ref. Code</label>
                                    <div>{{ viewItem.NewPositionRefCode || '-' }}</div>
                                </div>

                                <div class="view-item">
                                    <label>Start Date</label>
                                    <div>{{ viewItem.StartDate || '-' }}</div>
                                </div>

                                <div class="view-item">
                                    <label>End Date</label>
                                    <div>{{ viewItem.EndDate || '-' }}</div>
                                </div>
                            </div>
                        </div>

                        <div v-if="viewItem.HiringBudget === 'SRO'" class="view-section">
                            <div class="view-section-title">
                                <i class="bi bi-cash-coin"></i>
                                Budget Details
                            </div>

                            <div class="view-grid">
                                <div class="view-item">
                                    <label>Charge Account / Cost Account</label>
                                    <div>{{ viewItem.ChargeAccount || '-' }}</div>
                                </div>

                                <div class="view-item">
                                    <label>Finance Cost Account Code</label>
                                    <div>{{ viewItem.FinanceCostAccountCode || '-' }}</div>
                                </div>
                            </div>
                        </div>

                        <div v-if="viewItem.NatureOfEmployment === 'Individual Contributor'" class="view-section">
                            <div class="view-section-title">
                                <i class="bi bi-person-workspace"></i>
                                Individual Contributor Details
                            </div>

                            <div class="view-grid">
                                <div class="view-item">
                                    <label>Subject of Request</label>
                                    <div>{{ viewItem.SubjectOfRequest || '-' }}</div>
                                </div>

                                <div class="view-item">
                                    <label>Nationality</label>
                                    <div>{{ viewItem.Nationality || '-' }}</div>
                                </div>

                                <div class="view-item">
                                    <label>Type of Request</label>
                                    <div>{{ viewItem.TypeOfRequest || '-' }}</div>
                                </div>

                                <div class="view-item">
                                    <label>Work Arrangement</label>
                                    <div>{{ viewItem.WorkArrangement || '-' }}</div>
                                </div>

                                <div class="view-item view-wide">
                                    <label>Task / Scope of Work</label>
                                    <div>{{ viewItem.TaskScopeOfWork || '-' }}</div>
                                </div>

                                <div class="view-item">
                                    <label>Estimated Cost</label>
                                    <div>{{ viewItem.EstimatedCost || '-' }}</div>
                                </div>

                                <div class="view-item view-wide">
                                    <label>Department Justification</label>
                                    <div>{{ viewItem.DepartmentJustification || '-' }}</div>
                                </div>
                            </div>
                        </div>

                        <div v-if="viewItem.FinanceCostAccountCode || viewItem.FinanceComments || viewItem.ChargeAccount"
                            class="view-section">
                            <div class="view-section-title">
                                <i class="bi bi-cash-coin"></i>
                                Finance Details
                            </div>

                            <div class="view-grid">
                                <div class="view-item">
                                    <label>Charge Account / Cost Account</label>
                                    <div>{{ viewItem.ChargeAccount || '-' }}</div>
                                </div>

                                <div class="view-item">
                                    <label>Finance Cost Account Code</label>
                                    <div>{{ viewItem.FinanceCostAccountCode || '-' }}</div>
                                </div>

                                <div class="view-item view-wide">
                                    <label>Finance Comments</label>
                                    <div>{{ viewItem.FinanceComments || '-' }}</div>
                                </div>
                            </div>
                        </div>

                        <div class="view-section">
                            <div class="view-section-title d-flex justify-content-between align-items-center">
                                <span>
                                    <i class="bi bi-paperclip"></i>
                                    Attachments
                                </span>

                                <button v-if="requestDocuments.length" class="btn btn-sm btn-outline-primary"
                                    @click="downloadAllDocuments">
                                    <i class="bi bi-download me-1"></i>
                                    Download All
                                </button>
                            </div>

                            <div v-if="requestDocuments.length" class="document-list">
                                <div v-for="doc in requestDocuments" :key="doc.id" class="document-row">
                                    <div class="document-left">
                                        <div class="document-icon">
                                            <i class="bi bi-file-earmark-text"></i>
                                        </div>

                                        <div>
                                            <div class="document-name">
                                                {{ doc.documentName }}
                                            </div>

                                            <div class="document-file">
                                                {{ doc.fileName }}
                                            </div>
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

                        <div class="view-section">
                            <div class="view-section-title">
                                <i class="bi bi-clock-history"></i>
                                Hiring Request Updates
                            </div>

                            <div v-if="requestUpdates.length" class="timeline-list">
                                <div v-for="update in requestUpdates" :key="update.id" class="timeline-item">
                                    <div class="timeline-icon" :class="getUpdateIconClass(update.updateType)">
                                        <i :class="getUpdateIcon(update.updateType)"></i>
                                    </div>

                                    <div class="timeline-content">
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

                    <div v-else-if="modalMode === 'hrAcceptance'" class="hr-action-wrapper">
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
                                <label>Position</label>
                                <strong>{{ selectedItem?.CandidatePosition }}</strong>
                            </div>
                        </div>

                        <div v-if="actionErrors.length" class="alert alert-danger">
                            <ul class="mb-0">
                                <li v-for="(err, index) in actionErrors" :key="index">
                                    {{ err }}
                                </li>
                            </ul>
                        </div>

                        <div class="mb-3">
                            <label class="form-label fw-bold">HR Decision <span class="text-danger">*</span></label>

                            <div class="decision-options">
                                <label class="decision-card" :class="{ selected: hrActionType === 'accept' }">
                                    <input v-model="hrActionType" type="radio" value="accept" />

                                    <div class="decision-icon success">
                                        <i class="bi bi-check2-circle"></i>
                                    </div>

                                    <div>
                                        <div class="decision-title">Accept Request</div>
                                        <div class="decision-desc">
                                            Documents and details are complete. Move request to HR Processing.
                                        </div>
                                    </div>
                                </label>

                                <label class="decision-card" :class="{ selected: hrActionType === 'return' }">
                                    <input v-model="hrActionType" type="radio" value="return" />

                                    <div class="decision-icon danger">
                                        <i class="bi bi-arrow-return-left"></i>
                                    </div>

                                    <div>
                                        <div class="decision-title">Send Back for Rework</div>
                                        <div class="decision-desc">
                                            Missing details or documents. Return request to requestor.
                                        </div>
                                    </div>
                                </label>
                            </div>
                        </div>

                        <div>
                            <label class="form-label fw-bold">
                                Comments
                                <span v-if="hrActionType === 'return'" class="text-danger">*</span>
                            </label>

                            <textarea v-model="hrComments" rows="4" class="form-control"
                                placeholder="Enter HR comments..."></textarea>
                        </div>
                    </div>

                    <div v-else-if="modalMode === 'hrUpdate'" class="hr-action-wrapper">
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
                                <label>Current Status</label>
                                <strong>{{ selectedItem?.RequestStatus }}</strong>
                            </div>
                        </div>

                        <div v-if="updateErrors.length" class="alert alert-danger">
                            <ul class="mb-0">
                                <li v-for="(err, index) in updateErrors" :key="index">
                                    {{ err }}
                                </li>
                            </ul>
                        </div>

                        <div>
                            <label class="form-label fw-bold">
                                HR Update / Comments <span class="text-danger">*</span>
                            </label>

                            <textarea v-model="updateComments" rows="5" class="form-control"
                                placeholder="Enter HR update comments..."></textarea>
                        </div>
                    </div>

                    <div v-else-if="modalMode === 'sendToFinance'" class="hr-action-wrapper">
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
                                <label>Current Status</label>
                                <strong>{{ selectedItem?.RequestStatus }}</strong>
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
                                <i class="bi bi-cash-coin"></i>
                            </div>

                            <div>
                                <div class="finance-route-title">Route request to Finance Team</div>
                                <div class="finance-route-text">
                                    Finance team will update the cost account / charge account details and return it
                                    back to
                                    HR.
                                </div>
                            </div>
                        </div>

                        <div class="row g-3 mt-1">
                            <div class="col-md-6">
                                <label class="form-label fw-bold">Finance Team</label>
                                <input type="text" class="form-control" :value="selectedItem?.FinanceTeamEmail || '-'"
                                    disabled />
                            </div>

                            <div class="col-md-6">
                                <label class="form-label fw-bold">Current HR Focalpoint</label>
                                <input type="text" class="form-control" :value="selectedItem?.HRFocalPointEmail || '-'"
                                    disabled />
                            </div>

                            <div class="col-md-12">
                                <label class="form-label fw-bold">
                                    Comments to Finance <span class="text-danger">*</span>
                                </label>

                                <textarea v-model="financeComments" rows="5" class="form-control"
                                    placeholder="Enter comments/instruction for Finance..."></textarea>
                            </div>
                        </div>
                    </div>

                    <div v-else-if="modalMode === 'completeRequest'" class="hr-action-wrapper">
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
                                <label>Current Status</label>
                                <strong>{{ selectedItem?.RequestStatus }}</strong>
                            </div>
                        </div>

                        <div v-if="completionErrors.length" class="alert alert-danger">
                            <ul class="mb-0">
                                <li v-for="(err, index) in completionErrors" :key="index">
                                    {{ err }}
                                </li>
                            </ul>
                        </div>

                        <div class="completion-box">
                            <div class="completion-icon">
                                <i class="bi bi-check2-circle"></i>
                            </div>

                            <div>
                                <div class="completion-title">
                                    Mark hiring request as completed
                                </div>

                                <div class="completion-text">
                                    This will complete the hiring workflow and notify the requestor.
                                </div>
                            </div>
                        </div>

                        <div class="mt-3">
                            <label class="form-label fw-bold">
                                Completion Comments <span class="text-danger">*</span>
                            </label>

                            <textarea v-model="completionComments" rows="5" class="form-control"
                                placeholder="Enter completion comments..."></textarea>
                        </div>
                    </div>

                    <div v-else class="alert alert-info mb-0">
                        HR action form will be connected in the next step.
                    </div>
                </div>

                <div class="modal-footer">
                    <button class="btn btn-outline-secondary btn-sm" data-bs-dismiss="modal">
                        Close
                    </button>

                    <button v-if="modalMode === 'hrAcceptance'" class="btn btn-primary btn-sm" :disabled="actionSaving"
                        @click="submitHRAcceptance">
                        <span v-if="actionSaving" class="spinner-border spinner-border-sm me-1"></span>
                        Submit Decision
                    </button>

                    <button v-if="modalMode === 'hrUpdate'" class="btn btn-primary btn-sm" :disabled="actionSaving"
                        @click="submitHRUpdate">
                        <span v-if="actionSaving" class="spinner-border spinner-border-sm me-1"></span>
                        Save Update
                    </button>

                    <button v-if="modalMode === 'sendToFinance'" class="btn btn-warning btn-sm" :disabled="actionSaving"
                        @click="submitSendToFinance">
                        <span v-if="actionSaving" class="spinner-border spinner-border-sm me-1"></span>
                        Send to Finance
                    </button>

                    <button v-if="modalMode === 'completeRequest'" class="btn btn-success btn-sm"
                        :disabled="actionSaving" @click="submitCompleteRequest">
                        <span v-if="actionSaving" class="spinner-border spinner-border-sm me-1"></span>
                        Complete Request
                    </button>
                </div>
            </div>
        </div>
    </div>

    <div v-if="hrToast.show" class="app-toast" :class="hrToast.type === 'success' ? 'toast-success' : 'toast-error'">
        <div class="toast-icon">
            <i class="bi" :class="hrToast.type === 'success'
                ? 'bi-check-circle-fill'
                : 'bi-exclamation-triangle-fill'"></i>
        </div>

        <div>
            <div class="toast-title">{{ hrToast.title }}</div>
            <div class="toast-message">{{ hrToast.message }}</div>
        </div>

        <button class="toast-close" @click="hrToast.show = false">
            <i class="bi bi-x"></i>
        </button>
    </div>

</template>

<script setup>

import JSZip from 'jszip'

import { computed, onMounted, ref } from 'vue'
import { Modal } from 'bootstrap'
import hiringRequestService from '../../services/hiringRequestService'
import spRestService from '../../services/spRestService'
import appSettings from '../../config/appSettings'

const loading = ref(false)
const searchText = ref('')
const selectedStatus = ref('')
const selectedNature = ref('')
const activeTab = ref('pending')

const actionModalRef = ref(null)
const modalTitle = ref('HR Action')
const modalSubtitle = ref('')
const selectedItem = ref(null)

const requests = ref([])

const modalMode = ref('')
const viewItem = ref(null)

const requestDocuments = ref([])

const hrActionType = ref('')
const hrComments = ref('')
const actionSaving = ref(false)
const actionErrors = ref([])

const currentUser = ref(null)

const updateComments = ref('')
const updateErrors = ref([])

const financeComments = ref('')
const financeErrors = ref([])

const completionComments = ref('')
const completionErrors = ref([])

const requestUpdates = ref([])

const hasHRAccess = ref(false)
const accessChecked = ref(false)
const systemConfig = ref({})

const statuses = computed(() => {
    return [...new Set(requests.value.map(x => x.RequestStatus).filter(Boolean))]
})

const natures = computed(() => {
    return [...new Set(requests.value.map(x => x.NatureOfEmployment).filter(Boolean))]
})

const pendingCount = computed(() =>
    requests.value.filter(x =>
        ['Submitted', 'HR Review', 'HR Processing', 'Finance Completed'].includes(x.RequestStatus)
    ).length
)

const inProgressCount = computed(() =>
    requests.value.filter(x =>
        ['Finance Review'].includes(x.RequestStatus)
    ).length
)

const returnedCount = computed(() =>
    requests.value.filter(x => x.RequestStatus === 'Returned').length
)

const completedCount = computed(() =>
    requests.value.filter(x => x.RequestStatus === 'Hiring Completed').length
)

const filteredRequests = computed(() => {
    let data = [...requests.value]

    if (activeTab.value === 'pending') {
        data = data.filter(x =>
            ['Submitted', 'HR Review', 'HR Processing', 'Finance Completed'].includes(x.RequestStatus)
        )
    }

    if (activeTab.value === 'progress') {
        data = data.filter(x =>
            ['Finance Review'].includes(x.RequestStatus)
        )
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
            String(x.CandidatePosition || '').toLowerCase().includes(s) ||
            String(x.RequestorEmail || '').toLowerCase().includes(s)
        )
    }

    return data
})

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

function getInitials(name) {
    if (!name) return '?'

    return name
        .split(' ')
        .map(x => x.charAt(0))
        .join('')
        .substring(0, 2)
        .toUpperCase()
}

function openModal(title, item) {
    selectedItem.value = item
    modalTitle.value = title
    modalSubtitle.value = item?.RequestNo || ''
    const modal = new Modal(actionModalRef.value)
    modal.show()
}

function closeModal() {
    const modal = Modal.getInstance(actionModalRef.value)
    if (modal) modal.hide()
}

const hrToast = ref({
    show: false,
    type: 'success',
    title: '',
    message: ''
})

function showHRToast(type, title, message) {
    hrToast.value = { show: true, type, title, message }

    setTimeout(() => {
        hrToast.value.show = false
    }, 3500)
}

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

function checkHRAccess() {
    const email = currentUser.value?.Email || ''

    hasHRAccess.value =
        emailInConfig(email, systemConfig.value.HR_FOCALPOINT) ||
        emailInConfig(email, systemConfig.value.HR_MANAGER) ||
        emailInConfig(email, systemConfig.value.SYSTEM_ADMIN)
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


async function submitCompleteRequest() {
    completionErrors.value = []

    if (!completionComments.value.trim()) {
        completionErrors.value.push('Completion comments are required.')
    }

    if (completionErrors.value.length) return

    try {
        actionSaving.value = true

        const item = selectedItem.value

        await hiringRequestService.update(item.Id, {
            RequestStatus: 'Hiring Completed',
            CurrentStage: 'HIRING_COMPLETED',
            CurrentApproverEmail: '',
            CurrentApproverName: '-',
            CompletedDate: new Date().toISOString(),
            HRComments: completionComments.value
        })

        await addRequestHistory({
            requestId: item.Id,
            requestNo: item.RequestNo,
            updateType: 'Completion',
            status: 'Hiring Completed',
            comments: completionComments.value
        })

        await createEmailNotification({
            to: item.RequestorEmail,
            cc: item.HRFocalPointEmail || '',
            subject: `Hiring Request Completed - ${item.RequestNo}`,
            body: buildCompletionEmailBody(item),
            requestNo: item.RequestNo,
            // notificationType: 'Completion'
        })

        closeModal()

        await loadHRRequests()

        showHRToast(
            'success',
            'Request Completed',
            'Hiring request has been marked as completed.'
        )
    } catch (error) {
        console.error('Completion error', error)

        showHRToast(
            'error',
            'Completion Failed',
            'Unable to complete request. Please try again.'
        )
    } finally {
        actionSaving.value = false
    }
}

function buildCompletionEmailBody(item) {
    return `
Dear Requestor,

Your hiring request has been marked as completed.

Request No: ${item.RequestNo}
Candidate: ${item.CandidateName}
Position: ${item.CandidatePosition}

Completion Comments:
${completionComments.value}

Regards,
HR Team
`
}

async function submitSendToFinance() {
    financeErrors.value = []

    if (!financeComments.value.trim()) {
        financeErrors.value.push('Comments to Finance are required.')
    }

    const item = selectedItem.value

    if (!item?.FinanceTeamEmail) {
        financeErrors.value.push('Finance Team email is missing in request configuration.')
    }

    if (financeErrors.value.length) return

    try {
        actionSaving.value = true

        await hiringRequestService.update(item.Id, {
            RequestStatus: 'Finance Review',
            CurrentStage: 'FINANCE_REVIEW',
            CurrentApproverEmail: item.FinanceTeamEmail || '',
            CurrentApproverName: 'Finance Team',
            CostAccountRequired: true,
            HRComments: financeComments.value
        })

        await addRequestHistory({
            requestId: item.Id,
            requestNo: item.RequestNo,
            updateType: 'Status Update',
            status: 'Finance Review',
            comments: financeComments.value
        })

        await createEmailNotification({
            to: item.FinanceTeamEmail,
            cc: item.HRFocalPointEmail || '',
            subject: `Hiring Request Sent to Finance - ${item.RequestNo}`,
            body: buildFinanceEmailBody(item),
            requestNo: item.RequestNo,
            // notificationType: 'Sent to Finance'
        })

        closeModal()
        await loadHRRequests()

        showHRToast(
            'success',
            'Sent to Finance',
            'Hiring request has been routed to Finance Team.'
        )
    } catch (error) {
        console.error('Send to finance error', error)

        showHRToast(
            'error',
            'Action Failed',
            'Unable to send request to Finance. Please try again.'
        )
    } finally {
        actionSaving.value = false
    }
}

function buildFinanceEmailBody(item) {
    return `
Dear Finance Team,

A hiring request has been routed to Finance for cost account / charge account review.

Request No: ${item.RequestNo}
Candidate: ${item.CandidateName}
Position: ${item.CandidatePosition}
Nature of Employment: ${item.NatureOfEmployment}
Hiring Budget: ${item.HiringBudget}
Requestor: ${item.RequestorName || item.RequestorEmail}

HR Comments:
${financeComments.value}

Please update the finance details in the Hiring Request System.

Regards,
HR Team
`
}

async function submitHRUpdate() {
    updateErrors.value = []

    if (!updateComments.value.trim()) {
        updateErrors.value.push('HR update comments are required.')
    }

    if (updateErrors.value.length) return

    try {
        actionSaving.value = true

        const item = selectedItem.value

        await hiringRequestService.update(item.Id, {
            HRComments: updateComments.value
        })

        await addRequestHistory({
            requestId: item.Id,
            requestNo: item.RequestNo,
            updateType: 'HR Update',
            status: 'HR Update',
            comments: updateComments.value
        })

        await createEmailNotification({
            to: item.RequestorEmail,
            cc: item.HRFocalPointEmail || '',
            subject: `Hiring Request HR Update - ${item.RequestNo}`,
            body: buildHRUpdateEmailBody(item),
            requestNo: item.RequestNo,
            // notificationType: 'HR Update'
        })

        closeModal()
        await loadHRRequests()

        showHRToast(
            'success',
            'Update Saved',
            'HR update has been saved and notification sent.'
        )
    } catch (error) {
        console.error('HR update error', error)

        showHRToast(
            'error',
            'Update Failed',
            'Unable to save HR update. Please try again.'
        )
    } finally {
        actionSaving.value = false
    }
}

function buildHRUpdateEmailBody(item) {
    return `
Dear Requestor,

An HR update has been added for your hiring request.

Request No: ${item.RequestNo}
Candidate: ${item.CandidateName}
Position: ${item.CandidatePosition}
Current Status: ${item.RequestStatus}

HR Update:
${updateComments.value}

Regards,
HR Team
`
}

async function submitHRAcceptance() {
    actionErrors.value = []

    if (!hrActionType.value) {
        actionErrors.value.push('Please select HR decision.')
    }

    if (hrActionType.value === 'return' && !hrComments.value.trim()) {
        actionErrors.value.push('Comments are required when sending back for rework.')
    }

    if (actionErrors.value.length) return

    try {
        actionSaving.value = true

        if (hrActionType.value === 'accept') {
            await acceptHiringRequest()
        } else {
            await returnHiringRequest()
        }

        closeModal()
        await loadHRRequests()

        showHRToast(
            'success',
            'HR Decision Saved',
            hrActionType.value === 'accept'
                ? 'Request accepted and moved to HR Processing.'
                : 'Request sent back to requestor for rework.'
        )
    } catch (error) {
        console.error('HR acceptance error', error)

        showHRToast(
            'error',
            'Action Failed',
            'Unable to save HR decision. Please try again.'
        )
    } finally {
        actionSaving.value = false
    }
}

async function refreshData() {
    await loadHRRequests()
}

async function acceptHiringRequest() {
    const item = selectedItem.value

    await hiringRequestService.update(item.Id, {
        RequestStatus: 'HR Processing',
        CurrentStage: 'HR_PROCESSING',
        CurrentApproverEmail: item.HRFocalPointEmail || '',
        CurrentApproverName: 'HR Focalpoint'
    })

    await addRequestHistory({
        requestId: item.Id,
        requestNo: item.RequestNo,
        updateType: 'HR Update',
        status: 'HR Processing',
        comments: hrComments.value || 'Request accepted by HR Focalpoint.'
    })

    await createEmailNotification({
        to: item.RequestorEmail,
        cc: item.HiringManagerEmail || '',
        subject: `Hiring Request Accepted - ${item.RequestNo}`,
        body: `
Hiring request has been accepted by HR.

Request No: ${item.RequestNo}
Candidate: ${item.CandidateName}
Position: ${item.CandidatePosition}
Status: HR Processing

Comments:
${hrComments.value || 'Request accepted by HR Focalpoint.'}
`,
        requestNo: item.RequestNo,
        notificationType: 'HR Accepted'
    })
}

async function returnHiringRequest() {
    const item = selectedItem.value

    await hiringRequestService.update(item.Id, {
        RequestStatus: 'Returned',
        CurrentStage: 'RETURNED_TO_REQUESTOR',
        CurrentApproverEmail: item.RequestorEmail || '',
        CurrentApproverName: item.RequestorName || 'Requestor'
    })

    await addRequestHistory({
        requestId: item.Id,
        requestNo: item.RequestNo,
        updateType: 'Returned',
        status: 'Returned',
        comments: hrComments.value
    })

    await createEmailNotification({
        to: item.RequestorEmail,
        cc: item.HiringManagerEmail || '',
        subject: `Hiring Request Returned for Rework - ${item.RequestNo}`,
        body: `
Hiring request has been returned for rework.

Request No: ${item.RequestNo}
Candidate: ${item.CandidateName}
Position: ${item.CandidatePosition}

Comments:
${hrComments.value}
`,
        requestNo: item.RequestNo,
        notificationType: 'Returned'
    })
}

async function viewRequest(item) {
    modalMode.value = 'view'
    viewItem.value = item
    selectedItem.value = item
    modalTitle.value = 'View Hiring Request'
    modalSubtitle.value = item.RequestNo

    requestDocuments.value = []
    requestUpdates.value = []

    await loadRequestDocuments(item.RequestNo)
    await loadRequestUpdates(item.RequestNo)

    openModal('View Hiring Request', item)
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
        // NotificationType: notificationType,
        IsSent: false
    })
}

function openHRAcceptance(item) {
    modalMode.value = 'hrAcceptance'
    selectedItem.value = item
    viewItem.value = item
    hrActionType.value = ''
    hrComments.value = ''
    actionErrors.value = []

    modalTitle.value = 'HR Acceptance'
    modalSubtitle.value = item.RequestNo

    openModal('HR Acceptance', item)
}

function returnRequest(item) {
    openModal('Return Hiring Request', item)
}

function openStatusUpdate(item) {
    modalMode.value = 'hrUpdate'
    selectedItem.value = item
    viewItem.value = item

    updateComments.value = ''
    updateErrors.value = []

    modalTitle.value = 'Add HR Update'
    modalSubtitle.value = item.RequestNo

    openModal('Add HR Update', item)
}

function sendToFinance(item) {
    modalMode.value = 'sendToFinance'
    selectedItem.value = item
    viewItem.value = item

    financeComments.value = ''
    financeErrors.value = []

    modalTitle.value = 'Send to Finance'
    modalSubtitle.value = item.RequestNo

    openModal('Send to Finance', item)
}

function markCompleted(item) {
    modalMode.value = 'completeRequest'
    selectedItem.value = item
    viewItem.value = item

    completionComments.value = ''
    completionErrors.value = []

    modalTitle.value = 'Complete Hiring Request'
    modalSubtitle.value = item.RequestNo

    openModal('Complete Hiring Request', item)
}

function getStatusClass(status) {
    switch (status) {
        case 'Submitted':
        case 'HR Review':
            return 'status-blue'
        case 'Finance Review':
        case 'Finance Completed':
        case 'HR Processing':
            return 'status-orange'
        case 'Returned':
            return 'status-red'
        case 'Hiring Completed':
            return 'status-green'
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

async function downloadAllDocuments() {
  if (!requestDocuments.value.length) return

  try {
    const zip = new JSZip()

    for (const doc of requestDocuments.value) {
      const response = await fetch(doc.fileUrl, {
        credentials: 'include'
      })

      if (!response.ok) {
        console.warn('Failed to download file:', doc.fileName)
        continue
      }

      const blob = await response.blob()

      const safeFileName = doc.fileName || `document-${doc.id}`
      const folderName = doc.documentName || 'Documents'

      zip.folder(folderName).file(safeFileName, blob)
    }

    const zipBlob = await zip.generateAsync({ type: 'blob' })

    const url = window.URL.createObjectURL(zipBlob)
    const link = document.createElement('a')

    link.href = url
    link.download = `${viewItem.value?.RequestNo || selectedItem.value?.RequestNo || 'HiringRequest'}_Documents.zip`

    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    window.URL.revokeObjectURL(url)
  } catch (error) {
    console.error('Download zip error', error)
    showHRToast('error', 'Download Failed', 'Unable to download documents as ZIP.')
  }
}

function mapHRRequestItem(item) {
    return {
        Id: item.Id,
        RequestNo: item.RequestNo || '',
        CandidateName: item.CandidateName || '',
        CandidatePosition: item.CandidatePosition || '',
        NatureOfEmployment: item.NatureOfEmployment || '',
        HiringBudget: item.HiringBudget || '',
        RequestorName: item.RequestorName || item.RequestorEmail || '',
        RequestorEmail: item.RequestorEmail || '',
        RequestStatus: item.RequestStatus || '',
        CurrentStage: item.CurrentStage || '',
        CurrentApproverName:
            item.RequestStatus === 'Draft'
                ? '-'
                : item.CurrentApproverName || item.CurrentApproverEmail || '-',

        CurrentApproverEmail:
            item.RequestStatus === 'Draft'
                ? '-'
                : item.CurrentApproverEmail || '-',
        HRFocalPointEmail: item.HRFocalPointEmail || '',
        HRManagerEmail: item.HRManagerEmail || '',
        FinanceTeamEmail: item.FinanceTeamEmail || '',
        HiringManagerEmail: item.HiringManagerEmail || '',
        Center: item.Center || '',
        Grade: item.Grade || '',
        HiringLocation: item.HiringLocation || '',
        SponsorProjectCode: item.SponsorProjectCode || '',
        ReportingToEmail: item.ReportingToEmail || '',
        ChargeAccount: item.ChargeAccount || '',
        FinanceCostAccountCode: item.FinanceCostAccountCode || '',
        Modified: formatDate(item.Modified),

        HiringManagerName: item.HiringManager?.Title || '',
        ReportingTo: item.ReportingTo?.Title || '',
        StartDate: formatDate(item.StartDate),
        EndDate: formatDate(item.EndDate),
        NewPositionRefCode: item.NewPositionRefCode || '',
        SubjectOfRequest: item.SubjectOfRequest || '',
        Nationality: item.Nationality || '',
        TypeOfRequest: item.TypeOfRequest || '',
        TaskScopeOfWork: item.TaskScopeOfWork || '',
        EstimatedCost: item.EstimatedCost || '',
        WorkArrangement: item.WorkArrangement || '',
        DepartmentJustification: item.DepartmentJustification || '',

        CostAccountRequired: item.CostAccountRequired || false,

        FinanceCostAccountCode: item.FinanceCostAccountCode || '',
        FinanceComments: item.FinanceComments || '',
        ChargeAccount: item.ChargeAccount || '',
        CostAccountRequired: item.CostAccountRequired || false,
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

async function loadHRRequests() {
    try {
        loading.value = true

        const data = await hiringRequestService.getHRRequests()

        requests.value = data.map(mapHRRequestItem)
    } catch (error) {
        console.error('HR request load error', error)
    } finally {
        loading.value = false
    }
}

onMounted(async () => {
    try {
        currentUser.value = await spRestService.getCurrentUser()
        await loadSystemConfig()
        checkHRAccess()

        if (hasHRAccess.value) {
            await loadHRRequests()
        }
    } finally {
        accessChecked.value = true
    }
})
</script>

<style scoped>
.hr-dashboard-page {
    max-width: 100%;
}

.table-loading {
    padding: 45px;
    text-align: center;
    color: #64748b;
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

.hr-request-table {
    min-width: 1350px;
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

.action-btn.success {
    background: #16a34a;
    color: #ffffff;
}

.action-btn.danger {
    border-color: #dc2626;
    color: #dc2626;
}

.action-btn.primary {
    border-color: #0d6efd;
    color: #0d6efd;
}

.action-btn.warning {
    border-color: #f59e0b;
    color: #d97706;
}

.action-btn.outline-success {
    border-color: #16a34a;
    color: #16a34a;
}

.action-btn:hover,
.btn-icon:hover {
    opacity: 0.9;
}

.modal-header-blue {
    background: #003b70;
    color: #ffffff;
}

.modal-header-blue small {
    color: #dbeafe;
}

.user-cell {
    display: flex;
    align-items: center;
    gap: 10px;
}

.user-avatar {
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

.user-name {
    font-size: 13px;
    font-weight: 700;
    color: #0f172a;
}

.user-email {
    font-size: 11px;
    color: #64748b;
}

.pending-pill {
    background: #eef6ff;
    color: #0d6efd;
    border-radius: 30px;
    padding: 6px 11px;
    font-size: 12px;
    font-weight: 700;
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

.view-wide {
    grid-column: span 3;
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

.hr-action-wrapper {
    display: flex;
    flex-direction: column;
    gap: 16px;
}

.action-summary {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 12px;
    background: #f8fbff;
    border: 1px solid #dbe7f2;
    border-radius: 12px;
    padding: 14px;
}

.action-summary label {
    display: block;
    font-size: 12px;
    color: #64748b;
    font-weight: 700;
    margin-bottom: 4px;
}

.action-summary strong {
    font-size: 14px;
    color: #0f172a;
}

.decision-options {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
}

.decision-card {
    border: 1px solid #dbe7f2;
    border-radius: 14px;
    padding: 14px;
    display: flex;
    align-items: flex-start;
    gap: 12px;
    cursor: pointer;
    background: #ffffff;
}

.decision-card input {
    display: none;
}

.decision-card.selected {
    border-color: #003b70;
    background: #f0f7ff;
}

.decision-icon {
    width: 42px;
    height: 42px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
}

.decision-icon.success {
    background: #dcfce7;
    color: #16a34a;
}

.decision-icon.danger {
    background: #fee2e2;
    color: #dc2626;
}

.decision-title {
    font-size: 14px;
    font-weight: 800;
    color: #0f172a;
}

.decision-desc {
    font-size: 12px;
    color: #64748b;
    margin-top: 3px;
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

.completion-box {
    display: flex;
    align-items: flex-start;
    gap: 13px;
    background: #ecfdf5;
    border: 1px solid #bbf7d0;
    border-radius: 13px;
    padding: 14px 16px;
}

.completion-icon {
    width: 44px;
    height: 44px;
    border-radius: 12px;
    background: #dcfce7;
    color: #16a34a;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 20px;
}

.completion-title {
    font-size: 14px;
    font-weight: 800;
    color: #166534;
}

.completion-text {
    font-size: 13px;
    color: #166534;
    margin-top: 3px;
}

.timeline-list {
    display: flex;
    flex-direction: column;
    gap: 14px;
}

.timeline-item {
    display: flex;
    gap: 12px;
    position: relative;
}

.timeline-item:not(:last-child)::after {
    content: "";
    position: absolute;
    left: 19px;
    top: 42px;
    bottom: -14px;
    width: 2px;
    background: #dbe7f2;
}

.timeline-icon {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 16px;
    z-index: 1;
}

.timeline-blue {
    background: #dbeafe;
    color: #0d6efd;
}

.timeline-orange {
    background: #fff4df;
    color: #d97706;
}

.timeline-red {
    background: #ffe8e8;
    color: #dc2626;
}

.timeline-green {
    background: #e5f8ed;
    color: #16a34a;
}

.timeline-purple {
    background: #f3e8ff;
    color: #7e22ce;
}

.timeline-gray {
    background: #f1f5f9;
    color: #64748b;
}

.timeline-content {
    flex: 1;
    background: #f8fbff;
    border: 1px solid #dbe7f2;
    border-radius: 12px;
    padding: 12px 14px;
}

.timeline-title {
    font-size: 14px;
    font-weight: 800;
    color: #0f172a;
}

.timeline-status {
    margin-left: 8px;
    background: #eef6ff;
    color: #0d6efd;
    border-radius: 20px;
    padding: 3px 9px;
    font-size: 11px;
    font-weight: 800;
}

.timeline-meta {
    font-size: 12px;
    color: #64748b;
    margin-top: 3px;
    display: flex;
    gap: 6px;
    align-items: center;
}

.timeline-comments {
    font-size: 13px;
    color: #334155;
    margin-top: 9px;
    white-space: pre-wrap;
    line-height: 1.45;
}

.empty-updates {
    text-align: center;
    padding: 28px;
    color: #64748b;
}

.empty-updates i {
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

.view-section-title button {
    font-size: 12px;
    font-weight: 700;
}
</style>