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
        component: () => import('../features/candidate/deck/DeckView.vue'),
        meta: { nav: { label: 'Mazo', icon: 'cards', order: 0 } },
      },
      {
        path: 'ofertas/:id',
        name: 'candidate.offer',
        props: true,
        component: () => import('../features/candidate/deck/OfferDetailView.vue'),
      },
      {
        path: 'ofertas/:id/postular',
        name: 'candidate.apply',
        props: true,
        component: () => import('../features/candidate/applications/ApplyView.vue'),
      },
      {
        path: 'por-completar',
        name: 'candidate.pending',
        component: () => import('../features/candidate/pending/PendingView.vue'),
        meta: { nav: { label: 'Por completar', icon: 'clock', order: 1 } },
      },
      {
        path: 'postulaciones',
        name: 'candidate.applications',
        component: () => import('../features/candidate/applications/ApplicationsView.vue'),
        meta: { nav: { label: 'Postulaciones', icon: 'inbox', order: 2 } },
      },
      {
        path: 'matches',
        name: 'candidate.matches',
        component: () => import('../features/candidate/matches/MatchesView.vue'),
        meta: { nav: { label: 'Matches', icon: 'match', order: 3 } },
      },
      {
        path: 'perfil',
        name: 'candidate.profile',
        component: () => import('../features/candidate/profile/ProfileView.vue'),
        meta: { nav: { label: 'Perfil', icon: 'user', order: 4 } },
      },
    ],
  },
]
