<script setup lang="ts">
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

/** 筆記本風格資訊卡項目 */
interface NotebookInfoItem {
  /** 欄位名稱 */
  label: string
  /** 欄位值 */
  value: string | number | null | undefined
}

defineProps<{
  /** 卡片主標題 */
  title: string
  /** 標題下方的補充說明 */
  description: string
  /** 項目列表資料 */
  items: NotebookInfoItem[]
}>()
</script>

<template>
  <Card class="relative overflow-hidden border-island-ocean-border bg-card shadow-sm">
    <CardHeader>
      <CardTitle class="text-base text-island-title">
        {{ title }}
      </CardTitle>

      <CardDescription class="text-base text-muted-foreground">
        {{ description }}
      </CardDescription>
    </CardHeader>

    <CardContent class="space-y-4 pt-0 pl-[1.2rem]">
      <div
        v-for="(item, index) in items"
        :key="`${item.label}-${index}`"
        class="bg-transparent px-4 py-3"
      >
        <p class="text-sm font-medium tracking-wide text-muted-foreground">
          {{ item.label }}
        </p>

        <p
          class="mt-1 border-b border-island-ocean-border-strong pb-[0.35rem] text-base font-semibold text-foreground"
        >
          {{ item.value }}
        </p>
      </div>
    </CardContent>
  </Card>
</template>
