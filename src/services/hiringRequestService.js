import appSettings from '../config/appSettings'
import spRestService from './spRestService'

const listName = appSettings.lists.hiringRequests

const hiringRequestService = {
  getRequesterRequests(email) {
    const query =
      `?$select=*,HiringManager/Id,HiringManager/Title,ReportingTo/Id,ReportingTo/Title` +
      `&$expand=HiringManager,ReportingTo` +
      `&$filter=RequestorEmail eq '${email}' and IsDeleted eq 0` +
      `&$orderby=Modified desc`

    return spRestService.getItems(listName, query)
  },

  getHRRequests() {
    const query =
      `?$select=*,HiringManager/Id,HiringManager/Title,ReportingTo/Id,ReportingTo/Title` +
      `&$expand=HiringManager,ReportingTo` +
      `&$filter=IsDeleted eq 0 and RequestStatus ne 'Draft'` +
      `&$orderby=Modified desc`

    return spRestService.getItems(listName, query)
  },

  getFinanceRequests() {
    const query =
      `?$select=*` +
      `&$filter=IsDeleted eq 0 and ` +
      `(` +
      `RequestStatus eq 'Finance Review' or ` +
      `CostAccountRequired eq 1` +
      `)` +
      `&$orderby=Modified desc`

    return spRestService.getItems(listName, query)
  },

  getAllRequestsForReports() {
    const query =
      `?$select=*` +
      `&$filter=IsDeleted eq 0` +
      `&$orderby=Created desc`

    return spRestService.getItems(listName, query)
  },

  getHRPendingRequests(hrEmail) {
    const query =
      `?$filter=CurrentApproverEmail eq '${hrEmail}' and IsDeleted eq 'No'` +
      `&$orderby=Modified desc`

    return spRestService.getItems(listName, query)
  },

  getFinancePendingRequests(financeEmail) {
    const query =
      `?$filter=CurrentStage eq 'FINANCE_REVIEW' and IsDeleted eq 'No'` +
      `&$orderby=Modified desc`

    return spRestService.getItems(listName, query)
  },

  getCompletedRequests() {
    const query =
      `?$filter=RequestStatus eq 'Hiring Completed' and IsDeleted eq 'No'` +
      `&$orderby=Modified desc`

    return spRestService.getItems(listName, query)
  },

  getById(id) {
    return spRestService.getItemById(listName, id)
  },

  create(data) {
    return spRestService.addItem(listName, data)
  },

  update(id, data) {
    return spRestService.updateItem(listName, id, data)
  }
}

export default hiringRequestService