<script setup lang="ts" generic="T extends Record<string, unknown> = Record<string, unknown>">
import type { HTMLAttributes } from 'vue'
import { ArrowLeft } from 'lucide-vue-next'
import AppButton from '@/components/common/button/AppButton.vue'
import { Card, CardDescription, CardTitle } from '@/components/ui/card'
import TableDataGrid from '@/components/common/table/TableDataGrid.vue'
import TableFilterControls from '@/components/common/table/TableFilterControls.vue'
import type { TableFilterControl } from '@/components/common/table/TableFilterControls.vue'
import TablePaginationBar from '@/components/common/table/TablePaginationBar.vue'

interface TableColumn {
  key: string
  label: string
  class?: HTMLAttributes['class']
  cellClass?: HTMLAttributes['class']
  sortable?: boolean
  format?: (row: T) => string | number
}

type SortOrder = 'ASC' | 'DESC'

/** 區塊標題與共用表格設定 */
withDefaults(
  defineProps<{
    title: string
    subtitle: string
    columns?: TableColumn[]
    rows?: T[]
    loading?: boolean
    page?: number
    total?: number
    totalPages?: number
    searchValue?: string
    searchPlaceholder?: string
    filters?: TableFilterControl[]
    sortBy?: string
    sortOrder?: SortOrder
    /** 是否顯示返回按鈕 */
    showBackButton?: boolean
  }>(),
  {
    loading: false,
    page: 1,
    total: 0,
    totalPages: 1,
    filters: () => [],
    sortBy: '',
    sortOrder: 'ASC',
    showBackButton: false,
  },
)

const emit = defineEmits<{
  'update:searchValue': [value: string]
  search: []
  'update:filter': [payload: { key: string; value: string }]
  'filter-change': []
  'sort-change': [payload: { sortBy: string; sortOrder: SortOrder }]
  'go-page': [page: number]
  back: []
}>()

defineSlots<{
  default?: () => unknown
  actions?: () => unknown
  row?: (props: { row: T }) => unknown
  cell?: (props: { row: T; column: TableColumn; value: string | number }) => unknown
}>()
</script>

<template>
  <Card class="m-4 min-w-0 gap-3 bg-card p-4 sm:m-5 sm:p-5">
    <!-- 返回按鈕 -->
    <div v-if="showBackButton" class="flex">
      <AppButton
        label="返回上一頁"
        color="cyanLight"
        class="h-11 px-5 text-base font-semibold shadow-sm"
        @click="emit('back')"
      >
        <template #leading>
          <ArrowLeft class="mr-2 size-5" />
        </template>
      </AppButton>
    </div>

    <!-- 標題卡：與返回按鈕分開 -->
    <div
      class="relative overflow-hidden rounded-lg border border-island-ocean-border bg-linear-to-r from-island-ocean-bg/80 via-island-sky/70 to-island-mint-bg/80 px-4 py-3.5 sm:px-5"
    >
      <!-- 左側裝飾色條 -->
      <div
        class="absolute inset-y-0 left-0 w-1.5 bg-linear-to-b from-island-ocean-bright via-island-sky-bright to-island-mint-bright"
      />

      <!-- 原本的標題與操作區 -->
      <div
        class="relative flex flex-col gap-3 pl-2 sm:flex-row sm:items-start sm:justify-between sm:pl-3"
      >
        <div class="flex items-start gap-3">
          <span
            aria-hidden="true"
            class="mt-1 size-2.5 shrink-0 rounded-full bg-island-ocean ring-4 ring-island-ocean-border-strong/70"
          />

          <div class="min-w-0">
            <CardTitle class="text-lg tracking-tight text-island-title sm:text-xl">
              {{ title }}
            </CardTitle>

            <CardDescription class="mt-1 leading-relaxed">
              {{ subtitle }}
            </CardDescription>
          </div>
        </div>

        <div v-if="$slots.actions" class="mt-1 shrink-0 sm:mt-2 sm:ml-4">
          <slot name="actions" />
        </div>
      </div>
    </div>

    <!-- 區塊主要內容 -->
    <TableFilterControls
      v-if="columns?.length"
      :search-value="searchValue"
      :search-placeholder="searchPlaceholder"
      :filters="filters"
      @update:search-value="emit('update:searchValue', $event)"
      @update:filter="emit('update:filter', $event)"
      @filter-change="emit('filter-change')"
      @search="emit('search')"
    >
      <TableDataGrid
        :columns="columns"
        :rows="rows ?? []"
        :is-loading="loading"
        :sort-by="sortBy"
        :sort-order="sortOrder"
        @sort-change="emit('sort-change', $event)"
      >
        <template v-if="$slots.row" #row="scope">
          <slot name="row" v-bind="scope" />
        </template>

        <template v-if="$slots.cell" #cell="scope">
          <slot name="cell" v-bind="scope" />
        </template>
      </TableDataGrid>

      <TablePaginationBar
        :total="total"
        :page="page"
        :total-pages="totalPages"
        @go-page="emit('go-page', $event)"
      />
    </TableFilterControls>

    <div v-if="$slots.default" class="min-w-0">
      <slot />
    </div>
  </Card>
</template>
