<script setup lang="ts">
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

withDefaults(
  defineProps<{
    /** 小卡上方標題 */
    title: string
    /**
     * 內文呈現方式。
     * - stat：主要指標用大字（預設）
     * - location：地址等長句，兩行截斷、字級較小
     */
    variant?: 'stat' | 'location'
  }>(),
  { variant: 'stat' },
)
</script>

<template>
  <Card class="relative overflow-hidden border-island-ocean-border bg-card shadow-sm">
    <CardHeader class="pb-2">
      <CardTitle class="text-base font-medium text-muted-foreground">
        {{ title }}
      </CardTitle>
    </CardHeader>

    <CardContent>
      <p
        :class="
          variant === 'location'
            ? 'line-clamp-2 text-lg font-semibold text-foreground'
            : 'text-3xl font-bold tracking-tight text-foreground'
        "
      >
        <slot />
      </p>
    </CardContent>
  </Card>
</template>
