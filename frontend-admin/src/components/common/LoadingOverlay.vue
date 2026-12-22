<script setup lang="ts">
import { ref, watch } from 'vue'
import { Spinner } from '@/components/ui/spinner'

const props = withDefaults(
  defineProps<{
    active: boolean
    title?: string
    description?: string
    showTimer?: boolean
  }>(),
  {
    title: '資料讀取中，請稍候...',
    description: '',
    showTimer: true,
  },
)

const elapsedSeconds = ref(0)

// 每次開始讀取時重新計時，結束或離開頁面時停止
watch(
  () => props.active,
  (active, _, onCleanup) => {
    elapsedSeconds.value = 0
    if (!active) return

    const startTime = performance.now()

    const timer = window.setInterval(() => {
      elapsedSeconds.value = Math.floor((performance.now() - startTime) / 1000)
    }, 1000)

    onCleanup(() => window.clearInterval(timer))
  },
  { immediate: true },
)
</script>

<template>
  <div
    v-if="active"
    class="absolute inset-0 z-999 flex items-center justify-center bg-(--light-beige-color)/80"
  >
    <div class="flex flex-col items-center gap-2 p-4 text-center text-(--brown-color)">
      <!-- 讀取動畫 -->
      <Spinner
        class="mb-2 size-12 text-(--deep-pink-color) motion-reduce:animate-none"
        aria-hidden="true"
      />

      <!-- 讀取訊息 -->
      <div class="flex flex-col gap-1" role="status">
        <p class="m-0 text-(length:--font-size-heading) font-semibold text-(--deep-pink-color)">
          {{ title }}
        </p>

        <p v-if="description" class="m-0 text-(length:--font-size-subtitle) font-semibold">
          {{ description }}
        </p>
      </div>

      <!-- 等待時間 -->
      <p
        v-if="showTimer"
        class="mt-1 text-(length:--font-size-subtitle) font-semibold tabular-nums opacity-75"
      >
        已等待 {{ elapsedSeconds }} 秒
      </p>
    </div>
  </div>
</template>
