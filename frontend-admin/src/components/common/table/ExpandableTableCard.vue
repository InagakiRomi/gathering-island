<script setup lang="ts" generic="T extends Record<string, unknown> & { id: number }">
import { computed, ref } from 'vue'
import AppButton from '@/components/common/button/AppButton.vue'
import TableDataGrid from '@/components/common/table/TableDataGrid.vue'
import TablePaginationBar from '@/components/common/table/TablePaginationBar.vue'

/** 表格欄位 */
interface Column {
  key: string
  label: string
  cellClass?: string
  format?: (row: T) => string
}

const props = withDefaults(
  defineProps<{
    title: string
    columns: Column[]
    rows: T[]
    page: number
    total: number
    totalPages: number
    loading?: boolean
    failed?: boolean
    previewLimit?: number
    totalText?: string
    emptyText?: string
    failedText?: string
  }>(),
  {
    loading: false,
    failed: false,
    previewLimit: 5,
    emptyText: '查無資料',
    failedText: '無法取得資料',
  },
)

const emit = defineEmits<{
  (event: 'go-page', page: number): void
}>()

defineSlots<{
  cell?: (props: { row: T; column: { key: string }; value: unknown }) => unknown
}>()

/** 展開狀態與預覽資料 */
const expanded = ref(false)

const visibleRows = computed(() =>
  expanded.value ? props.rows : props.rows.slice(0, props.previewLimit),
)

/** 展開或收起，收起時回到第一頁 */
function handleToggle() {
  if (props.loading) return

  expanded.value = !expanded.value

  if (!expanded.value && props.page !== 1) {
    emit('go-page', 1)
  }
}

/** 切換頁碼 */
function handlePageChange(nextPage: number) {
  if (
    !expanded.value ||
    props.loading ||
    nextPage === props.page ||
    !Number.isInteger(nextPage) ||
    nextPage < 1 ||
    nextPage > props.totalPages
  ) {
    return
  }

  emit('go-page', nextPage)
}
</script>

<template>
  <section class="space-y-4 rounded-xl border border-island-ocean-border bg-card p-4 sm:p-5">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div class="space-y-1">
        <h3 class="text-lg font-semibold text-island-title">
          {{ title }}
        </h3>

        <p class="text-sm text-muted-foreground">
          {{ totalText ?? (loading ? '載入中...' : failed ? '查詢失敗' : `共 ${total} 筆資料`) }}
        </p>
      </div>

      <AppButton
        v-if="expanded || (!failed && total > previewLimit)"
        :label="expanded ? `收起${title}` : `查看全部${title}`"
        color="cyanLight"
        :disabled="loading"
        @click="handleToggle"
      />
    </div>

    <div v-if="failed && !loading" class="py-4 text-center text-muted-foreground">
      {{ failedText }}
    </div>

    <div v-else class="overflow-hidden rounded-lg border border-border bg-card">
      <TableDataGrid
        :columns="columns"
        :rows="visibleRows"
        :is-loading="loading"
        :empty-text="emptyText"
      >
        <template #cell="{ row, column, value }">
          <slot name="cell" :row="row as T" :column="column" :value="value">
            {{ value }}
          </slot>
        </template>
      </TableDataGrid>

      <TablePaginationBar
        v-if="expanded"
        :page="page"
        :total="total"
        :total-pages="totalPages"
        @go-page="handlePageChange"
      />
    </div>
  </section>
</template>
