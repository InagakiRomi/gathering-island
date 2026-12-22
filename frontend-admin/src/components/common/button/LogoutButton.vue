<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import { authControllerLogout } from '@/api/generated/sdk.gen'
import AppButton from '@/components/common/button/AppButton.vue'

const router = useRouter()
const authStore = useAuthStore()

/** 執行登出 */
async function handleLogout() {
  if (authStore.refreshToken) {
    try {
      await authControllerLogout({
        body: {
          refreshToken: authStore.refreshToken,
        },
        throwOnError: true,
      })
    } catch (error) {
      console.error('後端登出失敗', error)
    }
  }

  authStore.clearSession()
  await router.replace({ name: 'login' })
}
</script>

<template>
  <AppButton label="登出" color="dangerLight" @click="handleLogout" />
</template>
