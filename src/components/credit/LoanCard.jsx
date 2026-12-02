import { useTranslation } from 'react-i18next'
import Badge from '../Badge'
import Card from '../Card'
import { fmtBDT, fmtDate } from '../../lib/format'

const STATUS_VARIANT = { submitted: 'amber', approved: 'green', declined: 'red' }

export function LoanStatusBadge({ status }) {
  const { t } = useTranslation()
  return <Badge variant={STATUS_VARIANT[status]}>{t(`credit.status.${status}`)}</Badge>
}

// A farmer's own loan application.
export default function LoanCard({ loan }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  return (
    <Card className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-bold text-slate-900">{t(`credit.purposes.${loan.purpose}`)}</p>
        <LoanStatusBadge status={loan.status} />
      </div>
      <p className="text-sm text-slate-600">{t('credit.requested', { amount: fmtBDT(loan.amount, lang), months: loan.months })}</p>
      {loan.status === 'approved' && <p className="font-semibold text-brand-800">{t('credit.approvedAmount', { amount: fmtBDT(loan.approvedAmount, lang) })}</p>}
      {loan.status === 'declined' && <p className="text-sm text-red-700">{t(`credit.declineReasons.${loan.declineReason}`)}</p>}
      <p className="text-xs text-slate-400">{fmtDate(loan.decidedAt ?? loan.requestedAt, lang)}</p>
    </Card>
  )
}
