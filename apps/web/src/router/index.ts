import { createRouter, createWebHistory } from 'vue-router'
import { candidateRoutes } from './routes.candidate'
import { employerRoutes } from './routes.employer'

export const router = createRouter({
  history: createWebHistory(),
  routes: [...candidateRoutes, ...employerRoutes],
})
