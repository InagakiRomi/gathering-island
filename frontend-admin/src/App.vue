<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { healthControllerCheck } from '@/api/generated/sdk.gen'
import { useErrorDialog } from '@/composables/useErrorDialog'

import AppHeader from '@/components/layout/AppHeader.vue'
import AppFooter from '@/components/layout/AppFooter.vue'
import AlertDialog from '@/components/common/AlertDialog.vue'
import LoadingOverlay from '@/components/common/LoadingOverlay.vue'

import backgroundImage from '@/assets/images/background.jpg'

const backendReady = ref(false)
const { errorVisible, errorMessage } = useErrorDialog()

let retryTimer: number | undefined
let checking = false
let disposed = false

/** 檢查後端健康狀態，失敗時自動重試 */
async function checkBackend() {
  if (checking || disposed) return

  checking = true

  try {
    const { data } = await healthControllerCheck({
      throwOnError: true,
    })

    if (disposed) return

    if (data?.status !== 'ok') {
      throw new Error('後端服務尚未就緒')
    }

    backendReady.value = true
  } catch {
    if (disposed) return

    backendReady.value = false
    errorVisible.value = false

    retryTimer = window.setTimeout(() => {
      void checkBackend()
    }, 5000)
  } finally {
    checking = false
  }
}

/** 進入網站時喚醒後端 */
onMounted(() => {
  void checkBackend()
})

/** 離開頁面時停止重試 */
onUnmounted(() => {
  disposed = true
  window.clearTimeout(retryTimer)
})
</script>

<template>
  <!-- 後端啟動畫面 -->
  <div v-if="!backendReady" class="relative min-h-dvh">
    <LoadingOverlay
      :active="true"
      title="正在啟動後端，請稍候..."
      description="首次啟動約需 3～5 分鐘，完成後將自動進入網站"
    />
  </div>

  <!-- 網站主要版型 -->

  <div
    class="flex min-h-dvh flex-col bg-cover bg-center bg-no-repeat bg-fixed text-foreground"
    :style="{
      backgroundImage: `linear-gradient(#ffffff33, #ffffff33), url(${backgroundImage})`,
    }"
  >
    <AppHeader />

    <main class="flex-1">
      <RouterView />
    </main>

    <AppFooter />
  </div>

  <!-- 全域錯誤視窗 -->
  <AlertDialog
    v-model:open="errorVisible"
    variant="error"
    :description="errorMessage"
    close-text="確定"
  />
</template>
