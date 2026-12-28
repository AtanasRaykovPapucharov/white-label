import { defineRouter } from '#q-app'
import { createRouter, createWebHashHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    component: () => import('@/layouts/MainLayout.vue'),
    children: [
      { path: '', name: 'home', component: () => import('@/pages/HomePage.vue') },
      { path: 'story', name: 'story', component: () => import('@/pages/StoryPage.vue') },
      { path: 'studio', name: 'studio', component: () => import('@/pages/StudioPage.vue') },
      { path: 'crate', name: 'crate', component: () => import('@/pages/CratePage.vue') },
      { path: ':rest(.*)*', name: 'lost', component: () => import('@/pages/LostPage.vue') },
    ],
  },
]

export default defineRouter(() =>
  createRouter({
    history: createWebHashHistory(import.meta.env.QUASAR_VUE_ROUTER_BASE),
    routes,
    scrollBehavior: (to, from, saved) => saved ?? { left: 0, top: 0 },
  }),
)
