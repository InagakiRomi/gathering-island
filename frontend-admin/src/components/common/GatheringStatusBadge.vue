<script setup lang="ts">
import { computed } from 'vue'
import { Badge } from '@/components/ui/badge'
import { GATHERING_STATUS_TEXT_MAP, type GatheringStatus } from '@/types/gatherings.types'

const props = defineProps<{
  status?: GatheringStatus
}>()

/** 活動狀態 Badge 配色 */
const STATUS_BADGE_CLASS_MAP: Record<GatheringStatus, string> = {
  OPEN: 'border-island-ocean-border-strong bg-island-ocean text-primary-foreground',
  UPCOMING: 'border-island-mint-border bg-island-mint-bg text-island-mint',
  CLOSED: 'border-border bg-muted text-muted-foreground',
}

/** 活動狀態顯示資料 */
const statusDisplay = computed(() => {
  const status = props.status

  if (!status || !Object.prototype.hasOwnProperty.call(GATHERING_STATUS_TEXT_MAP, status)) {
    return {
      text: '-',
      class: 'border-border bg-muted text-muted-foreground',
    }
  }

  return {
    text: GATHERING_STATUS_TEXT_MAP[status],
    class: STATUS_BADGE_CLASS_MAP[status],
  }
})
</script>

<template>
  <Badge variant="outline" :class="statusDisplay.class">
    {{ statusDisplay.text }}
  </Badge>
</template>
