<script setup lang="ts" generic="T extends Record<string, unknown> = Record<string, unknown>">
import { type HTMLAttributes } from 'vue'
import {
  Table,
  TableBody,
  TableCell,
  TableEmpty,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

/** 表格欄位設定 */
interface TableColumn {
  key: string
  label: string
  class?: HTMLAttributes['class']
  sortable?: boolean
  cellClass?: HTMLAttributes['class']
  format?: (row: T) => string | number
}

/** 排序方向 */
type SortOrder = 'ASC' | 'DESC'

/** 元件接收的外部資料 */
const props = withDefaults(
  defineProps<{
    columns: TableColumn[]
    rows: T[]
    isLoading?: boolean
    loadingText?: string
    emptyText?: string
    rowKey?: string
    sortBy?: string
    sortOrder?: SortOrder
  }>(),
  {
    isLoading: false,
    loadingText: '載入中...',
    emptyText: '查無資料',
    rowKey: 'id',
    sortBy: '',
    sortOrder: 'ASC',
  },
)

/** 保留原本 row 插槽，並提供共用欄位呈現 */
defineSlots<{
  row?: (props: { row: T }) => unknown
  cell?: (props: { row: T; column: TableColumn; value: string | number }) => unknown
}>()

/** 只格式化顯示文字，不修改原始資料 */
function getCellText(row: T, column: TableColumn): string | number {
  if (column.format) return column.format(row)
  const value = row[column.key]
  return value === null || value === undefined || value === '' ? '-' : String(value)
}

/** 元件對外發送的事件 */
const emit = defineEmits<{
  (
    event: 'sort-change',
    payload: {
      sortBy: string
      sortOrder: SortOrder
    },
  ): void
}>()

/** 檢查欄位是否可排序 */
function isSortable(column: TableColumn): boolean {
  return column.sortable === true
}

/** 切換排序欄位與方向 */
function onSortClick(column: TableColumn) {
  if (props.isLoading || !isSortable(column)) {
    return
  }

  const nextSortOrder: SortOrder =
    props.sortBy === column.key && props.sortOrder === 'ASC' ? 'DESC' : 'ASC'

  emit('sort-change', {
    sortBy: column.key,
    sortOrder: nextSortOrder,
  })
}

/** 取得排序指示符號 */
function getSortIndicator(column: TableColumn): string {
  if (props.sortBy !== column.key) {
    return '↕'
  }

  return props.sortOrder === 'ASC' ? '↑' : '↓'
}

/** 取得無障礙排序狀態 */
function getAriaSort(column: TableColumn) {
  if (!isSortable(column) || props.sortBy !== column.key) {
    return undefined
  }

  return props.sortOrder === 'ASC' ? 'ascending' : 'descending'
}
</script>

<template>
  <Table>
    <!-- 表頭 -->
    <TableHeader>
      <TableRow>
        <TableHead
          v-for="column in props.columns"
          :key="column.key"
          class="bg-secondary/80 text-center text-secondary-foreground"
          :class="column.class"
          :aria-sort="getAriaSort(column)"
        >
          <!-- 可排序欄位 -->
          <button
            v-if="isSortable(column)"
            type="button"
            class="inline-flex cursor-pointer select-none items-center gap-1 hover:text-island-mint-strong"
            :disabled="props.isLoading"
            @click="onSortClick(column)"
          >
            <span>{{ column.label }}</span>

            <span class="opacity-80" aria-hidden="true">
              {{ getSortIndicator(column) }}
            </span>
          </button>

          <!-- 一般欄位 -->
          <span v-else>
            {{ column.label }}
          </span>
        </TableHead>
      </TableRow>
    </TableHeader>

    <!-- 表格內容 -->
    <TableBody>
      <!-- 載入中 -->
      <TableRow v-if="props.isLoading">
        <TableCell :colspan="props.columns.length" class="text-center">
          {{ props.loadingText }}
        </TableCell>
      </TableRow>

      <!-- 無資料 -->
      <TableEmpty v-else-if="!props.rows.length" :colspan="props.columns.length">
        {{ props.emptyText }}
      </TableEmpty>

      <!-- 資料列表 -->
      <template v-else>
        <TableRow
          v-for="row in props.rows"
          :key="String(row[props.rowKey])"
          class="odd:bg-card even:bg-island-ocean-stripe/35 hover:bg-island-mint-hover-bg/60"
        >
          <slot name="row" :row="row">
            <TableCell v-for="column in props.columns" :key="column.key" class="text-center" :class="column.cellClass">
              <slot name="cell" :row="row" :column="column" :value="getCellText(row, column)">
                {{ getCellText(row, column) }}
              </slot>
            </TableCell>
          </slot>
        </TableRow>
      </template>
    </TableBody>
  </Table>
</template>
