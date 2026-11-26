import AppShell from './AppShell'
import { adminNav } from './navConfig'

export default function AdminLayout() {
  return <AppShell items={adminNav} />
}
