import AppShell from './AppShell'
import { farmerNav } from './navConfig'

export default function FarmerLayout() {
  return <AppShell items={farmerNav} bottomNav />
}
