import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { createAuthGuard, LOGIN_PATH } from './guards'
import { candidateRoutes } from './routes.candidate'
import { employerRoutes } from './routes.employer'

const authRoutes: RouteRecordRaw[] = [
  {
    path: '/',
    component: () => import('../layouts/AuthLayout.vue'),
    meta: { guestOnly: true },
    redirect: LOGIN_PATH,
    children: [
      {
        path: 'ingresar',
        name: 'auth.login',
        component: () => import('../features/auth/LoginView.vue'),
      },
      {
        path: 'registro',
        name: 'auth.register',
        component: () => import('../features/auth/RegisterView.vue'),
      },
      {
        path: 'recuperar',
        name: 'auth.recover',
        component: () => import('../features/auth/RecoverView.vue'),
      },
    ],
  },
]

// The demo deck exists only in development, to try the swipe without a session.
const devRoutes: RouteRecordRaw[] = import.meta.env.DEV
  ? [
      {
        path: '/demo/mazo',
        name: 'demo.deck',
        component: () => import('../features/demo/SwipeDemoView.vue'),
      },
    ]
  : []

export const routes: RouteRecordRaw[] = [
  ...authRoutes,
  ...candidateRoutes,
  ...employerRoutes,
  ...devRoutes,
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

export const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
})

let authGuard: ReturnType<typeof createAuthGuard> | null = null

// The store is created on the first navigation: Pinia is not installed yet when this module loads.
router.beforeEach((to) => {
  authGuard ??= createAuthGuard(useAuthStore())
  return authGuard(to)
})
