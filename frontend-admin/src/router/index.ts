import { createRouter, createWebHashHistory } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'

declare module 'vue-router' {
  interface RouteMeta {
    requiresAuth?: boolean
    requiresAdmin?: boolean
  }
}

const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/LoginView.vue'),
      meta: { requiresAuth: false },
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
      component: () => import('@/views/DashboardPage.vue'),
      meta: {
        requiresAuth: true,
        requiresAdmin: true,
      },
    },
    {
      path: '/gatherings',
      name: 'gatherings',
      component: () => import('@/views/GatheringListPage.vue'),
      meta: {
        requiresAuth: true,
        requiresAdmin: true,
      },
    },
    {
      path: '/gatherings/:id',
      name: 'gathering-detail',
      component: () => import('@/views/GatheringDetailPage.vue'),
      meta: {
        requiresAuth: true,
        requiresAdmin: true,
      },
    },
    {
      path: '/users',
      name: 'users',
      component: () => import('@/views/UserListPage.vue'),
      meta: {
        requiresAuth: true,
        requiresAdmin: true,
      },
    },
    {
      path: '/users/:id',
      name: 'user-detail',
      component: () => import('@/views/UserDetailPage.vue'),
      meta: {
        requiresAuth: true,
        requiresAdmin: true,
      },
    },
    {
      path: '/tags',
      name: 'tags',
      component: () => import('@/views/TagListPage.vue'),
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

  const { requiresAuth, requiresAdmin } = to.meta

  // 尚未登入
  if (requiresAuth && !auth.isLoggedIn) {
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
