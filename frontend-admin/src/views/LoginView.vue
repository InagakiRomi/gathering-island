<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { LoaderCircle, LogIn } from 'lucide-vue-next'
import axios from 'axios'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'

import logo from '@/assets/images/logo.png'
import { authControllerLogin } from '@/api/generated/sdk.gen'
import { useAuthStore } from '@/stores/authStore'
import { useErrorDialog, isGlobalErrorHandled } from '@/composables/useErrorDialog'

const router = useRouter()
const authStore = useAuthStore()
const { showError } = useErrorDialog()

const email = ref('')
const password = ref('')
const submitting = ref(false)

/** 使用者登入 */
async function handleLogin() {
  if (submitting.value) return

  submitting.value = true

  const currentRoute = router.currentRoute.value

  try {
    const { data } = await authControllerLogin({
      body: {
        email: email.value,
        password: password.value,
      },
      throwOnError: true,
    })

    if (router.currentRoute.value !== currentRoute) return

    // 確認 Token
    if (!data?.accessToken || !data?.refreshToken) {
      showError('登入失敗，請稍後再試')
      return
    }

    // 儲存登入資訊
    authStore.setToken(data.accessToken)
    authStore.setRefreshToken(data.refreshToken)
    authStore.setRole(data.role)

    // 跳轉頁面
    await router.push({ name: 'dashboard' })
  } catch (error) {
    if (router.currentRoute.value !== currentRoute) return

    // 已由 API Interceptor 處理的錯誤，不重複顯示
    if (isGlobalErrorHandled(error)) return

    // 處理登入錯誤
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      showError('帳號或密碼錯誤')
    } else {
      showError('登入失敗，請稍後再試')
    }
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="flex w-full flex-1 flex-col items-center justify-center gap-8 px-6 py-12">
    <!-- Logo -->
    <img :src="logo" alt="聚會島 Logo" class="h-auto w-80 max-w-full object-contain" />

    <Card class="mx-auto w-full max-w-lg gap-8 p-8 md:p-12">
      <CardHeader class="flex flex-col items-center gap-4 p-0">
        <CardTitle class="text-2xl font-semibold"> 管理員登入 </CardTitle>
      </CardHeader>

      <CardContent class="p-0">
        <form class="flex flex-col gap-8" @submit.prevent="handleLogin">
          <div class="flex flex-col gap-6">
            <!-- 電子郵件 -->
            <div class="flex flex-col gap-2">
              <Label for="email">電子郵件</Label>

              <Input
                id="email"
                v-model="email"
                type="email"
                placeholder="請輸入電子郵件"
                autocomplete="email"
                :disabled="submitting"
                required
              />
            </div>

            <!-- 密碼 -->
            <div class="flex flex-col gap-2">
              <Label for="password">密碼</Label>

              <Input
                id="password"
                v-model="password"
                type="password"
                placeholder="請輸入密碼"
                autocomplete="current-password"
                :disabled="submitting"
                required
              />
            </div>
          </div>

          <!-- 登入按鈕 -->
          <Button type="submit" class="w-full" size="lg" :disabled="submitting">
            <LoaderCircle v-if="submitting" class="size-4 animate-spin" />

            <LogIn v-else class="size-4" />

            {{ submitting ? '登入中...' : '登入' }}
          </Button>
        </form>
      </CardContent>
    </Card>
  </div>
</template>
