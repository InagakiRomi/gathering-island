<script setup lang="ts">
import { Input } from '@/components/ui/input'
import AppButton from '@/components/common/button/AppButton.vue'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

/** 下拉選單選項 */
interface TableSelectOption {
  value: string
  label: string
}

/** 篩選器資料格式 */
export interface TableFilterControl {
  key: string
  label: string
  value: string
  options: TableSelectOption[]
}

/** 元件接收的外部資料 */
withDefaults(defineProps<{
  searchValue?: string
  searchLabel?: string
  searchPlaceholder?: string
  searchButtonText?: string
  filters?: TableFilterControl[]
}>(), {
  searchLabel: '關鍵字',
  searchPlaceholder: '請輸入關鍵字',
  searchButtonText: '搜尋',
  filters: () => [],
})

/** 元件對外發送的事件 */
const emit = defineEmits<{
  (event: 'update:searchValue', value: string): void
  (event: 'search'): void
  (event: 'update:filter', payload: { key: string; value: string }): void
  (event: 'filter-change'): void
}>()

/** 「全部」選項的保留值 */
const ALL_VALUE = '__all__'
</script>

<template>
  <div class="overflow-hidden rounded-xl border border-island-ocean-border-strong shadow-sm">
    <!-- 篩選與搜尋區 -->
    <div
      v-if="searchValue !== undefined || filters.length"
      class="grid gap-5 border-b bg-linear-to-r from-island-mint-bg/80 via-island-ocean-bg/70 to-island-sky/80 p-4 md:grid-cols-4 md:p-5"
    >
      <!-- 搜尋區 -->
      <div v-if="searchValue !== undefined" class="md:col-span-2">
        <Label for="table-search" class="text-accent-foreground">
          {{ searchLabel }}
        </Label>

        <!-- 搜尋輸入框與按鈕 -->
        <div class="mt-1.5 flex gap-2">
          <Input
            id="table-search"
            :model-value="searchValue"
            :placeholder="searchPlaceholder"
            class="h-10 bg-card/95 placeholder:text-placeholder focus-visible:border-ring focus-visible:ring-ring/20"
            @update:model-value="(value) => emit('update:searchValue', String(value))"
            @keyup.enter="emit('search')"
          />

          <AppButton
            type="button"
            color="cyan"
            :label="searchButtonText"
            class="h-10 min-w-20 font-semibold shadow-sm"
            @click="emit('search')"
          />
        </div>
      </div>

      <!-- 下拉篩選器 -->
      <div v-for="filter in filters" :key="filter.key">
        <Label :for="`table-filter-${filter.key}`" class="text-accent-foreground">
          {{ filter.label }}
        </Label>

        <Select
          :model-value="filter.value === '' ? ALL_VALUE : filter.value"
          @update:model-value="
            (value) => {
              const rawValue = String(value ?? '')

              emit('update:filter', {
                key: filter.key,
                value: rawValue === ALL_VALUE ? '' : rawValue,
              })

              emit('filter-change')
            }
          "
        >
          <!-- 目前選取值 -->
          <SelectTrigger
            :id="`table-filter-${filter.key}`"
            class="mt-1.5 h-10 w-full bg-card/95 focus:ring-ring/20"
          >
            <SelectValue />
          </SelectTrigger>

          <!-- 下拉選單內容 -->
          <SelectContent class="bg-popover/98">
            <SelectItem
              v-for="option in filter.options"
              :key="option.value || 'all'"
              :value="option.value === '' ? ALL_VALUE : option.value"
            >
              {{ option.label }}
            </SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>

    <slot />
  </div>
</template>
