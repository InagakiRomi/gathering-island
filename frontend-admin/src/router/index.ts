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
      path: '/admin',
      component: () => import('@/layouts/AdminLayout.vue'),
      meta: {
        requiresAuth: true,
        requiresAdmin: true,
      },
      children: [
        {
          path: 'dashboard',
          name: 'admin-dashboard',
          component: () => import('@/views/admin/DashboardPage.vue'),
        },
        {
          path: 'gatherings',
          name: 'admin-gatherings',
          component: () => import('@/views/admin/GatheringListPage.vue'),
        },
        {
          path: 'gatherings/:id',
          name: 'admin-gathering-detail',
          component: () => import('@/views/admin/GatheringDetailPage.vue'),
        },
        {
          path: 'users',
          name: 'admin-users',
          component: () => import('@/views/admin/UserListPage.vue'),
        },
        {
          path: 'users/:id',
          name: 'admin-user-detail',
          component: () => import('@/views/admin/UserDetailPage.vue'),
        },
        {
          path: 'tags',
          name: 'admin-tags',
          component: () => import('@/views/admin/TagListPage.vue'),
        },
      ],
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
