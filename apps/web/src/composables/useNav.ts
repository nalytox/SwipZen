import type { Role } from '@swipzen/shared/common'
import { useRouter } from 'vue-router'
import type { IconName } from '../components/ui/icons'

export interface NavItem {
  name: string
  label: string
  icon: IconName
}

// Reads the raw route tree because normalized records lose the parent's meta.role (C-07).
export function useNav(role: Role): NavItem[] {
  const { options } = useRouter()
  return options.routes
    .filter((route) => route.meta?.role === role)
    .flatMap((route) => route.children ?? [])
    .flatMap((child) => {
      const nav = child.meta?.nav
      return nav && typeof child.name === 'string'
        ? [{ name: child.name, label: nav.label, icon: nav.icon, order: nav.order }]
        : []
    })
    .sort((a, b) => a.order - b.order)
    .map(({ name, label, icon }) => ({ name, label, icon }))
}
