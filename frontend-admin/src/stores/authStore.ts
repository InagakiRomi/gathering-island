import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { UserResponseDto } from '@/api/generated/types.gen.ts'

/** 使用者角色型別 */
type UserRole = UserResponseDto['role']

export const useAuthStore = defineStore('auth', () => {
  /** Access Token */
  const accessToken = ref<string | null>(localStorage.getItem('accessToken'))

  /** Refresh Token */
  const refreshToken = ref<string | null>(localStorage.getItem('refreshToken'))

  /** 取得已儲存的角色 */
  const storedRole = localStorage.getItem('accessRole')

  /** Access Role */
  const accessRole = ref<UserRole | null>(
    storedRole === 'ADMIN' || storedRole === 'USER' ? storedRole : null,
  )

  /** 是否已登入 */
  const isLoggedIn = computed(() => !!accessToken.value)

  /** 是否為管理員 */
  const isAdmin = computed(() => isLoggedIn.value && accessRole.value === 'ADMIN')

  /** 設定 Access Token */
  function setToken(token: string) {
    accessToken.value = token
    localStorage.setItem('accessToken', token)
  }

  /** 設定 Refresh Token */
  function setRefreshToken(token: string) {
    refreshToken.value = token
    localStorage.setItem('refreshToken', token)
  }

  /** 設定 Role */
  function setRole(role: UserRole) {
    accessRole.value = role
    localStorage.setItem('accessRole', role)
  }

  /** 清除登入狀態 */
  function clearSession() {
    accessToken.value = null
    refreshToken.value = null
    accessRole.value = null

    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
    localStorage.removeItem('accessRole')
  }

  return {
    accessToken,
    refreshToken,
    accessRole,
    isLoggedIn,
    isAdmin,
    setToken,
    setRefreshToken,
    setRole,
    clearSession,
  }
})
