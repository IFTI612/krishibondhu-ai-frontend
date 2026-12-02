import { Navigate, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import RoleCard from '../../components/RoleCard'
import { useToast } from '../../components/Toast'
import { useAuthStore } from '../../store/useAuthStore'
import { ROLE_HOME } from '../../layouts/navConfig'
import { login } from '../../api/auth'

const ROLES = ['farmer', 'business', 'bank', 'admin']

export default function Login() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const toast = useToast()
  const queryClient = useQueryClient()
  const user = useAuthStore((s) => s.user)
  const setUser = useAuthStore((s) => s.login)

  const mutation = useMutation({
    mutationFn: login,
    onSuccess: (u) => {
      queryClient.clear()
      setUser(u)
      toast.success(t('login.welcome', { name: i18n.language === 'bn' ? u.nameBn : u.name }))
      navigate(ROLE_HOME[u.role])
    },
    onError: () => toast.error(t('login.failed')),
  })

  if (user && !mutation.isPending) return <Navigate to={ROLE_HOME[user.role]} replace />

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="mx-auto max-w-xl text-center">
        <h1 className="text-3xl font-extrabold text-brand-900 sm:text-4xl">{t('login.title')}</h1>
        <p className="mt-3 text-slate-600">{t('login.subtitle')}</p>
      </div>
      <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {ROLES.map((role) => (
          <RoleCard
            key={role}
            role={role}
            onClick={() => mutation.mutate(role)}
            loading={mutation.isPending && mutation.variables === role}
            disabled={mutation.isPending}
          />
        ))}
      </div>
      <p className="mt-6 text-center text-sm text-slate-500">{t('login.demoNote')}</p>
    </section>
  )
}
