import appSettings from '../config/appSettings'
import spRestService from './spRestService'

const listName = appSettings.lists.emailQueue

const emailQueueService = {
  addEmail({
    to,
    cc = '',
    subject,
    body,
    requestNo,
    notificationType
  }) {
    return spRestService.addItem(listName, {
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
}

export default emailQueueService