import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { BadgeCheck, Search, ShieldOff, UserX } from 'lucide-react'
import Badge from '../../components/Badge'
import Button from '../../components/Button'
import Card from '../../components/Card'
import EmptyState from '../../components/EmptyState'
import { inputCls } from '../../components/Field'
import QueryBoundary from '../../components/QueryBoundary'
import { Skeleton } from '../../components/Spinner'
import { useToast } from '../../components/Toast'
import ConfidenceBar from '../../components/disease/ConfidenceBar'
import { getUsers, verifyUser } from '../../api/admin'
import { fmtNum, pick } from '../../lib/format'
import { cn } from '../../lib/cn'

export default function Users() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const toast = useToast()
  const queryClient = useQueryClient()
  const [q, setQ] = useState('')
  const [role, setRole] = useState('')
  const [status, setStatus] = useState('')
  const query = useQuery({ queryKey: ['adminUsers'], queryFn: getUsers })

  const toggle = useMutation({
    mutationFn: (u) => verifyUser(u.id, !u.verified),
    onSuccess: (u) => {
      ;['adminUsers', 'products', 'product', 'adminStats'].forEach((k) => queryClient.invalidateQueries({ queryKey: [k] }))
      toast.success(t(u.verified ? 'users.verifiedToast' : 'users.revokedToast', { name: pick(u, lang) }))
    },
    onError: () => toast.error(t('common.errorTitle')),
  })

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return (query.data ?? []).filter((u) =>
      (!role || u.role === role) &&
      (!status || (status === 'verified') === u.verified) &&
      (!needle || [u.name, u.nameBn, u.district, t(`districts.${u.district}`), u.phone].some((s) => s.toLowerCase().includes(needle))))
  }, [query.data, q, role, status, t])

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-extrabold text-brand-900 sm:text-3xl">{t('users.title')}</h1>
        <p className="mt-1 text-slate-600">{t('users.sub')}</p>
      </header>

      <Card className="flex flex-col gap-3 md:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" aria-hidden />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('users.search')} aria-label={t('users.search')} className={cn(inputCls, 'ps-10')} />
        </div>
        <select aria-label={t('users.role')} value={role} onChange={(e) => setRole(e.target.value)} className={cn(inputCls, 'md:w-44')}>
          <option value="">{t('users.allRoles')}</option>
          <option value="farmer">{t('roles.farmer')}</option>
          <option value="business">{t('roles.business')}</option>
        </select>
        <select aria-label={t('users.status')} value={status} onChange={(e) => setStatus(e.target.value)} className={cn(inputCls, 'md:w-44')}>
          <option value="">{t('users.allStatus')}</option>
          <option value="verified">{t('users.verified')}</option>
          <option value="unverified">{t('users.unverified')}</option>
        </select>
      </Card>

      <QueryBoundary query={query} loading={<Skeleton className="h-96" />} isEmpty={() => filtered.length === 0} empty={<EmptyState icon={UserX} title={t('users.empty')} description={t('users.emptyDesc')} />}>
        {() => (
          <>
            <p className="text-sm font-medium text-slate-600" aria-live="polite">{t('users.count', { count: filtered.length, n: fmtNum(filtered.length, lang) })}</p>
            <Card padding="p-0" className="overflow-hidden">
              <div className="relative overflow-x-auto">
                <table className="w-full min-w-[56rem] text-sm">
                  <caption className="sr-only">{t('users.title')}</caption>
                  <thead className="bg-slate-50 text-slate-500">
                    <tr>{['user', 'role', 'district', 'phone', 'trust', 'status'].map((c) => <th key={c} scope="col" className="px-4 py-3 text-start font-medium">{t(`users.${c}`)}</th>)}<th scope="col" className="px-4 py-3"><span className="sr-only">{t('users.verify')}</span></th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filtered.map((u) => (
                      <tr key={u.id} className="align-middle">
                        <th scope="row" className="px-4 py-3 text-start">
                          <span className="flex items-center gap-3">
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xl" aria-hidden>{u.avatar}</span>
                            <span>
                              <span className="block font-semibold text-slate-900">{pick(u, lang)}</span>
                              <span className="block text-xs font-normal text-slate-500">{t('users.activity', { l: fmtNum(u.listings, lang), o: fmtNum(u.ordersCount, lang) })}</span>
                            </span>
                          </span>
                        </th>
                        <td className="px-4 py-3"><Badge variant={u.role === 'farmer' ? 'green' : 'blue'}>{t(`roles.${u.role}`)}</Badge></td>
                        <td className="px-4 py-3">{t(`districts.${u.district}`)}</td>
                        <td className="px-4 py-3 whitespace-nowrap text-slate-600">{u.phone}</td>
                        <td className="w-36 px-4 py-3"><div className="flex items-center gap-2"><ConfidenceBar value={u.trustScore} thin className="flex-1" /><span className="w-8 text-end font-semibold">{fmtNum(u.trustScore, lang)}</span></div></td>
                        <td className="px-4 py-3">{u.verified ? <Badge variant="green" icon={BadgeCheck}>{t('users.verified')}</Badge> : <Badge variant="neutral">{t('users.unverified')}</Badge>}</td>
                        <td className="px-4 py-3 text-end">
                          <Button size="sm" variant={u.verified ? 'outline' : 'primary'} icon={u.verified ? ShieldOff : BadgeCheck} loading={toggle.isPending && toggle.variables?.id === u.id} onClick={() => toggle.mutate(u)}>
                            {u.verified ? t('users.revoke') : t('users.verify')}
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </>
        )}
      </QueryBoundary>
    </div>
  )
}
