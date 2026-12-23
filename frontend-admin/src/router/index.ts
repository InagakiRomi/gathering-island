import { createRouter, createWebHashHistory } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'

declare module 'vue-router' {
  interface RouteMeta {
    requiresAuth?: boolean
    requiresAdmin?: boolean
    guestOnly?: boolean
  }
}

const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/LoginView.vue'),
      meta: { requiresAuth: false, guestOnly: true },
    },
    {
      path: '/forbidden',
      name: 'forbidden',
      component: () => import('@/views/ForbiddenView.vue'),
      meta: {
        requiresAuth: true,
        requiresAdmin: false,
      },
    },
    {
      path: '/dashboard',
      name: 'dashboard',
      component: () => import('@/views/DashboardView.vue'),
      meta: {
        requiresAuth: true,
        requiresAdmin: true,
      },
    },
    {
      path: '/gatherings',
      name: 'gatherings',
      component: () => import('@/views/GatheringListView.vue'),
      meta: {
        requiresAuth: true,
        requiresAdmin: true,
      },
    },
    {
      path: '/gatherings/:id',
      name: 'gathering-detail',
      component: () => import('@/views/GatheringDetailView.vue'),
      meta: {
        requiresAuth: true,
        requiresAdmin: true,
      },
    },
    {
      path: '/users',
      name: 'users',
      component: () => import('@/views/UserListView.vue'),
      meta: {
        requiresAuth: true,
        requiresAdmin: true,
      },
    },
    {
      path: '/users/:id',
      name: 'user-detail',
      component: () => import('@/views/UserDetailView.vue'),
      meta: {
        requiresAuth: true,
        requiresAdmin: true,
      },
    },
    {
      path: '/tags',
      name: 'tags',
      component: () => import('@/views/TagListView.vue'),
      meta: {
        requiresAuth: true,
        requiresAdmin: true,
      },
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: { name: 'login' },
    },
  ],
})

router.beforeEach((to) => {
  const auth = useAuthStore()

  const { requiresAuth, requiresAdmin, guestOnly } = to.meta

  // 已登入，禁止進入訪客限定頁面
  if (guestOnly && auth.isLoggedIn) {
    return { name: 'dashboard' }
  }

  // 尚未登入
  if ((requiresAuth || requiresAdmin) && !auth.isLoggedIn) {
    return { name: 'login' }
  }

  // 不具備管理員權限
  if (requiresAdmin && !auth.isAdmin) {
    return { name: 'forbidden' }
  }

  // 允許進入目標頁面
  return true
})

export default router
