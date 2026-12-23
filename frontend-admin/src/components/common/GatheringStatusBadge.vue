<script setup lang="ts">
import { computed } from 'vue'
import { Badge, type BadgeVariants } from '@/components/ui/badge'
import { GATHERING_STATUS_TEXT_MAP } from '@/types/gatherings.types'

/** 活動狀態型別 */
type GatheringStatus = keyof typeof GATHERING_STATUS_TEXT_MAP

const props = defineProps<{
  status?: unknown
}>()

/** 活動狀態 Badge 樣式 */
const GATHERING_STATUS_BADGE_MAP: Record<GatheringStatus, BadgeVariants['variant']> = {
  OPEN: 'default',
  UPCOMING: 'secondary',
  CLOSED: 'destructive',
}

/** 活動狀態 Badge 配色 */
const STATUS_BADGE_CLASS_MAP: Record<GatheringStatus, string> = {
  OPEN: 'border-cyan-300 bg-cyan-500 text-white [a&]:hover:bg-cyan-600',
  UPCOMING: 'border-amber-300 bg-amber-100 text-amber-700 [a&]:hover:bg-amber-200',
  CLOSED: 'border-slate-300 bg-slate-500 text-white [a&]:hover:bg-slate-600',
}

/** 活動狀態顯示資料 */
const statusDisplay = computed(() => {
  const status = props.status as GatheringStatus

  if (!Object.prototype.hasOwnProperty.call(GATHERING_STATUS_TEXT_MAP, status)) {
    return {
      text: '-',
      variant: 'destructive' as const,
      class: '',
    }
  }

  return {
    text: GATHERING_STATUS_TEXT_MAP[status],
    variant: GATHERING_STATUS_BADGE_MAP[status],
    class: STATUS_BADGE_CLASS_MAP[status],
  }
})
</script>

<template>
  <Badge :variant="statusDisplay.variant" :class="statusDisplay.class">
    {{ statusDisplay.text }}
  </Badge>
</template>
