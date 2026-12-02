import { daysAgo, hoursAgo } from './time'

// Small-loan applications. `snapshot` is the KrishiScore at the time of applying.
const loans = [
  {
    id: 'l1', farmerId: 'f2', amount: 15000, purpose: 'inputs', months: 6, status: 'submitted',
    requestedAt: hoursAgo(30), decidedAt: null, approvedAmount: null, declineReason: null,
    snapshot: { total: 405, band: 'fair', limit: 15000 },
  },
  {
    id: 'l2', farmerId: 'f3', amount: 10000, purpose: 'equipment', months: 6, status: 'declined',
    requestedAt: daysAgo(12), decidedAt: daysAgo(10), approvedAmount: null, declineReason: 'lowScore',
    snapshot: { total: 372, band: 'building', limit: 0 },
  },
]

export default loans
