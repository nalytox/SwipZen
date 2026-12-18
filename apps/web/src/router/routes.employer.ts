import type { RouteRecordRaw } from 'vue-router'

export const employerRoutes: RouteRecordRaw[] = [
  {
    path: '/empresa',
    component: () => import('../layouts/EmployerLayout.vue'),
    meta: { role: 'EMPLOYER' },
    children: [
      {
        path: '',
        name: 'employer.home',
        component: () => import('../features/employer/home/EmployerHomeView.vue'),
        meta: { nav: { label: 'Inicio', icon: 'home', order: 0 } },
      },
    ],
  },
]
