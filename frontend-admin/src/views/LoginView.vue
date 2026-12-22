<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { CircleUserRound, LoaderCircle, LogIn } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import Alert from '@/components/common/AlertDialog.vue'

import { authControllerLogin } from '@/api/generated/sdk.gen'
import { useAuthStore } from '@/stores/authStore'

import { isAxiosError } from 'axios'

const router = useRouter()
const authStore = useAuthStore()

const email = ref('')
const password = ref('')
const submitting = ref(false)

// 錯誤視窗
const errorVisible = ref(false)
const errorMessage = ref('')

/** 顯示錯誤訊息 */
function showError(message: string) {
  errorMessage.value = message
  errorVisible.value = true
}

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

    // 確認 Access Token 與 Refresh Token
    if (!data?.accessToken || !data?.refreshToken) {
      showError('登入失敗，請稍後再試')
      return
    }

    // 儲存 Access Token
    authStore.setToken(data.accessToken)

    // 儲存 Refresh Token
    authStore.setRefreshToken(data.refreshToken)

    // 儲存使用者角色
    authStore.setRole(data.role)

    // 跳轉頁面
    await router.push({ name: 'dashboard' })
  } catch (error) {
    if (router.currentRoute.value !== currentRoute) return

    if (isAxiosError(error) && error.response?.status === 401) {
      showError('帳號或密碼錯誤')
      return
    }

    showError('登入失敗，請稍後再試')
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="flex w-full flex-1 items-center justify-center px-6 py-12">
    <Card class="mx-auto w-full max-w-lg gap-8 p-8 md:p-12">
      <CardHeader class="flex flex-col items-center gap-4 p-0">
        <CircleUserRound class="size-16 text-primary" />

        <div class="flex flex-col items-center gap-2">
          <CardTitle class="text-2xl font-semibold"> 會員登入 </CardTitle>
        </div>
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

    <!-- 錯誤視窗 -->
    <Alert
      v-model:open="errorVisible"
      title="登入失敗"
      :description="errorMessage"
      close-text="確定"
    />
  </div>
</template>
