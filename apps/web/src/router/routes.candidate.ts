import type { RouteRecordRaw } from 'vue-router'

export const candidateRoutes: RouteRecordRaw[] = [
  {
    path: '/candidato',
    component: () => import('../layouts/CandidateLayout.vue'),
    meta: { role: 'CANDIDATE' },
    children: [
      {
        path: '',
        name: 'candidate.home',
        component: () => import('../features/candidate/home/CandidateHomeView.vue'),
        meta: { nav: { label: 'Inicio', icon: 'home', order: 0 } },
      },
    ],
  },
]
