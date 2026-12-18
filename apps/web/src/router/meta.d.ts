import type { Role } from '@swipzen/shared/common'
import type { IconName } from '../components/ui/icons'

export {}

declare module 'vue-router' {
  interface RouteMeta {
    role?: Role
    nav?: { label: string; icon: IconName; order: number }
    guestOnly?: boolean
  }
}
