<script setup lang="ts">
import { computed } from 'vue'
import { AlertDialogAction, AlertDialogCancel } from 'reka-ui'

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'

import AppButton from '@/components/common/button/AppButton.vue'

/** 提示框類型 */
type AlertVariant = 'error' | 'success' | 'confirm'

/** 提示框狀態設定 */
const alertConfig = {
  error: {
    title: '發生錯誤',
    description: '讀取資料失敗，請稍後再試。',
    closeText: '關閉',
    dialogClass: 'bg-destructive-bg border-destructive-border',
    titleClass: 'text-destructive',
    contentClass: 'border-destructive-border',
    cancelColor: 'dangerLight',
    actionColor: 'danger',
  },
  success: {
    title: '操作成功',
    description: '操作已完成。',
    closeText: '關閉',
    dialogClass: 'bg-island-mint-bg border-island-mint-border',
    titleClass: 'text-island-mint',
    contentClass: 'border-island-mint-border',
    cancelColor: 'mintLight',
    actionColor: 'mint',
  },
  confirm: {
    title: '確認操作',
    description: '請確認是否繼續執行此操作。',
    closeText: '取消',
    dialogClass: 'bg-island-ocean-bg border-island-ocean-border',
    titleClass: 'text-island-ocean',
    contentClass: 'border-island-ocean-border',
    cancelColor: 'cyanLight',
    actionColor: 'cyan',
  },
} as const

/** 元件參數 */
const props = withDefaults(
  defineProps<{
    open: boolean
    variant?: AlertVariant
    title?: string
    description?: string
    closeText?: string
    confirmText?: string
    showConfirm?: boolean
    confirmDisabled?: boolean
    cancelDisabled?: boolean
  }>(),
  {
    variant: 'error',
    confirmText: '確認',
    showConfirm: undefined,
    confirmDisabled: false,
    cancelDisabled: false,
  },
)

/** 元件事件 */
const emit = defineEmits<{
  (event: 'update:open', value: boolean): void
  (event: 'confirm'): void
}>()

/** 目前狀態設定 */
const config = computed(() => alertConfig[props.variant])

/** 是否顯示確認按鈕 */
const showConfirm = computed(() => props.showConfirm ?? props.variant === 'confirm')
</script>

<template>
  <AlertDialog :open="props.open" @update:open="emit('update:open', $event)">
    <AlertDialogContent class="sm:max-w-md" :class="config.dialogClass">
      <!-- 標題 -->
      <AlertDialogHeader>
        <AlertDialogTitle class="text-lg font-semibold" :class="config.titleClass">
          {{ props.title ?? config.title }}
        </AlertDialogTitle>
      </AlertDialogHeader>

      <!-- 訊息內容 -->
      <div class="rounded-lg border bg-card px-4 py-3" :class="config.contentClass">
        <AlertDialogDescription class="text-foreground">
          {{ props.description ?? config.description }}
        </AlertDialogDescription>
      </div>

      <!-- 操作按鈕 -->
      <AlertDialogFooter>
        <AlertDialogCancel as-child>
          <AppButton
            :label="props.closeText ?? config.closeText"
            :color="showConfirm ? config.cancelColor : config.actionColor"
            :disabled="props.cancelDisabled"
          />
        </AlertDialogCancel>

        <AlertDialogAction v-if="showConfirm" as-child>
          <AppButton
            :label="props.confirmText"
            :color="config.actionColor"
            :disabled="props.confirmDisabled"
            @click="emit('confirm')"
          />
        </AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
</template>
