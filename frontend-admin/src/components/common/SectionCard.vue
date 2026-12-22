<script setup lang="ts">
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'

/** 區塊標題與副標題 */
defineProps<{
  title: string
  subtitle: string
}>()
</script>

<template>
  <Card class="gap-4 p-4 sm:p-5">
    <!-- 區塊標題卡 -->
    <div
      class="relative overflow-hidden rounded-lg border border-island-ocean-border bg-linear-to-r from-island-ocean-bg/80 via-island-sky/70 to-island-mint-bg/80 px-4 py-3.5 sm:px-5"
    >
      <!-- 左側裝飾色條 -->
      <div
        class="absolute inset-y-0 left-0 w-1.5 bg-linear-to-b from-island-ocean-bright via-island-sky-bright to-island-mint-bright"
      />

      <!-- 標題與操作區 -->
      <div
        class="relative flex flex-col gap-3 pl-2 sm:flex-row sm:items-start sm:justify-between sm:pl-3"
      >
        <div class="flex items-start gap-3">
          <!-- 裝飾圓點 -->
          <span
            aria-hidden="true"
            class="mt-1 size-2.5 shrink-0 rounded-full bg-island-ocean ring-4 ring-island-ocean-border-strong/70"
          />

          <!-- 標題與說明 -->
          <div class="min-w-0">
            <CardTitle class="text-lg tracking-tight text-island-title sm:text-xl">
              {{ title }}
            </CardTitle>

            <CardDescription class="mt-1 leading-relaxed">
              {{ subtitle }}
            </CardDescription>
          </div>
        </div>

        <!-- 操作按鈕 -->
        <div v-if="$slots.actions" class="mt-1 shrink-0 sm:mt-2 sm:ml-4">
          <slot name="actions" />
        </div>
      </div>
    </div>

    <!-- 區塊主要內容 -->
    <CardContent v-if="$slots.default" class="min-w-0 p-0">
      <slot />
    </CardContent>
  </Card>
</template>
