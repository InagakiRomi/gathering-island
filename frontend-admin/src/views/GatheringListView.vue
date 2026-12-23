<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'

import { gatheringsControllerGetGatherings } from '@/api/generated/sdk.gen'
import type {
  GatheringResponseDto,
  GatheringsControllerGetGatheringsData,
} from '@/api/generated/types.gen'

import AppButton from '@/components/common/button/AppButton.vue'
import GatheringStatusBadge from '@/components/common/GatheringStatusBadge.vue'
import SectionCard from '@/components/common/SectionCard.vue'

import { useErrorDialog, isGlobalErrorHandled } from '@/composables/useErrorDialog'
import { formatDateTime } from '@/utils/dateUtils'

import {
  GATHERING_STATUS_TEXT_MAP,
  GATHERING_TYPE_TEXT_MAP,
  type GatheringStatus,
  type GatheringType,
} from '@/types/gatherings.types'

type Query = NonNullable<GatheringsControllerGetGatheringsData['query']>
type SortBy = NonNullable<Query['sortBy']>
type SortOrder = NonNullable<Query['sortOrder']>

/** 搜尋及篩選條件 */
interface SearchFilters {
  tag?: string
  status?: GatheringStatus
  type?: GatheringType
  isArchived?: boolean
  sortBy: SortBy
  sortOrder: SortOrder
}

const router = useRouter()

// 錯誤視窗
const { showError } = useErrorDialog()

/** 聚會清單 */
const gatherings = ref<GatheringResponseDto[]>([])

/** 載入狀態 */
const loading = ref(false)

/** 分頁狀態 */
const PAGE_SIZE = 10
const page = ref(1)
const total = ref(0)
let latestRequestId = 0

/** 總頁數 */
const totalPages = computed(() => Math.max(1, Math.ceil(total.value / PAGE_SIZE)))

/** 標籤搜尋輸入 */
const searchInput = ref('')

/** 搜尋及篩選條件 */
const searchFilters = ref<SearchFilters>({
  sortBy: 'id',
  sortOrder: 'DESC',
})

/** 已成功套用的查詢條件 */
let appliedFilters: SearchFilters = { ...searchFilters.value }

/** 聚會狀態選項 */
const statusOptions = [
  { value: '', label: '全部' },
  ...Object.entries(GATHERING_STATUS_TEXT_MAP).map(([value, label]) => ({
    value,
    label,
  })),
]

/** 聚會類型選項 */
const typeOptions = [
  { value: '', label: '全部' },
  ...Object.entries(GATHERING_TYPE_TEXT_MAP).map(([value, label]) => ({
    value,
    label,
  })),
]

/** 封存狀態選項 */
const archivedOptions = [
  { value: '', label: '全部' },
  { value: 'true', label: '已封存' },
  { value: 'false', label: '未封存' },
]

/** 表格篩選條件 */
const filters = computed(() => [
  {
    key: 'status',
    label: '聚會狀態',
    value: searchFilters.value.status ?? '',
    options: statusOptions,
  },
  {
    key: 'type',
    label: '聚會類型',
    value: searchFilters.value.type ?? '',
    options: typeOptions,
  },
  {
    key: 'isArchived',
    label: '封存狀態',
    value:
      searchFilters.value.isArchived === undefined ? '' : String(searchFilters.value.isArchived),
    options: archivedOptions,
  },
])

/** 後端支援的排序欄位 */
const sortableFields: readonly SortBy[] = [
  'id',
  'participantNumbers',
  'price',
  'startTime',
  'deadline',
  'createdAt',
]

/** 確認欄位是否支援排序 */
function isSortable(key: string): key is SortBy {
  return sortableFields.some((field) => field === key)
}

/** 聚會表格欄位 */
const columns = (
  [
    { key: 'id', label: 'ID' },
    {
      key: 'title',
      label: '聚會名稱',
      cellClass: 'max-w-55 truncate text-left!',
    },
    {
      key: 'type',
      label: '聚會類型',
      format: (row: GatheringResponseDto) => GATHERING_TYPE_TEXT_MAP[row.type],
    },
    {
      key: 'status',
      label: '聚會狀態',
    },
    {
      key: 'location',
      label: '地點',
      cellClass: 'max-w-55 truncate text-left!',
    },
    {
      key: 'startTime',
      label: '開始時間',
      cellClass: 'whitespace-nowrap',
      format: (row: GatheringResponseDto) => formatDateTime(row.startTime),
    },
    {
      key: 'deadline',
      label: '報名截止時間',
      cellClass: 'whitespace-nowrap',
      format: (row: GatheringResponseDto) => formatDateTime(row.deadline),
    },
    {
      key: 'participantNumbers',
      label: '人數上限',
    },
    {
      key: 'price',
      label: '費用',
      format: (row: GatheringResponseDto) => `$${row.price}`,
    },
    {
      key: 'isArchived',
      label: '封存狀態',
      format: (row: GatheringResponseDto) => (row.isArchived ? '已封存' : '未封存'),
    },
    {
      key: 'actions',
      label: '操作',
    },
  ] satisfies {
    key: keyof GatheringResponseDto | 'actions'
    label: string
    cellClass?: string
    format?: (row: GatheringResponseDto) => string
  }[]
).map((column) => ({
  ...column,
  sortable: isSortable(column.key),
}))

/** 取得聚會清單 */
async function loadGatherings(targetPage = page.value, conditions = searchFilters.value) {
  const currentRoute = router.currentRoute.value
  const requestId = ++latestRequestId
  const requestFilters = { ...conditions }

  loading.value = true

  try {
    // 建立後端查詢參數
    const query: Query = {
      page: targetPage,
      limit: PAGE_SIZE,
      ...requestFilters,
    }

    // 呼叫聚會清單 API
    const { data } = await gatheringsControllerGetGatherings({
      query,
      throwOnError: true,
    })

    // 避免較早的請求覆蓋新的查詢結果
    if (requestId !== latestRequestId || router.currentRoute.value !== currentRoute) return

    if (!data) {
      searchFilters.value = { ...appliedFilters }
      showError('取得聚會清單失敗，請稍後再試')
      return
    }

    // 目前頁碼超出總頁數時，重新查詢有效頁面
    const lastPage = Math.max(1, Math.ceil(data.total / PAGE_SIZE))

    if (targetPage > lastPage) {
      await loadGatherings(lastPage, requestFilters)
      return
    }

    // 更新聚會清單與分頁狀態
    gatherings.value = data.items
    page.value = data.page ?? targetPage
    total.value = data.total

    // 儲存已成功套用的查詢條件
    appliedFilters = { ...requestFilters }
  } catch (error) {
    // 離開目前頁面後不顯示錯誤
    if (requestId !== latestRequestId || router.currentRoute.value !== currentRoute) return

    // 查詢失敗時恢復上次成功的篩選條件
    searchFilters.value = { ...appliedFilters }

    // 已由 API Interceptor 處理的錯誤，不重複顯示
    if (isGlobalErrorHandled(error)) return

    // 處理後端查詢參數錯誤
    if (axios.isAxiosError<{ message?: string | string[] }>(error) && error.response?.status === 400) {
      const message = error.response.data?.message

      showError(
        Array.isArray(message)
          ? message.join('、') || '聚會查詢參數不正確'
          : message || '聚會查詢參數不正確',
      )
      return
    }

    showError('取得聚會清單失敗，請稍後再試')
  } finally {
    if (requestId === latestRequestId) loading.value = false
  }
}

/** 搜尋聚會標籤 */
async function handleSearch() {
  searchFilters.value.tag = searchInput.value.trim() || undefined

  await loadGatherings(1)
}

/** 更新篩選條件 */
async function handleFilter({ key, value }: { key: string; value: string }) {
  switch (key) {
    case 'status':
      if (value && !Object.prototype.hasOwnProperty.call(GATHERING_STATUS_TEXT_MAP, value)) return

      searchFilters.value.status = value ? (value as GatheringStatus) : undefined
      break

    case 'type':
      if (value && !Object.prototype.hasOwnProperty.call(GATHERING_TYPE_TEXT_MAP, value)) return

      searchFilters.value.type = value ? (value as GatheringType) : undefined
      break

    case 'isArchived':
      if (!['', 'true', 'false'].includes(value)) return

      searchFilters.value.isArchived = value === '' ? undefined : value === 'true'
      break

    default:
      return
  }

  // 變更篩選條件後重新查詢第一頁
  await loadGatherings(1)
}

/** 更新排序條件 */
async function handleSort({ sortBy, sortOrder }: { sortBy: string; sortOrder: SortOrder }) {
  if (!isSortable(sortBy)) return

  searchFilters.value.sortBy = sortBy
  searchFilters.value.sortOrder = sortOrder

  // 變更排序條件後重新查詢第一頁
  await loadGatherings(1)
}

/** 切換頁碼 */
async function handlePageChange(nextPage: number) {
  if (nextPage === page.value || loading.value || nextPage < 1 || nextPage > totalPages.value)
    return

  await loadGatherings(nextPage, appliedFilters)
}

/** 前往聚會詳細頁面 */
function handleGatheringDetail(id: number) {
  router.push({
    name: 'gathering-detail',
    params: { id },
  })
}

/** 頁面初始化 */
onMounted(async () => {
  await loadGatherings()
})
</script>

<template>
  <SectionCard
    title="聚會管理"
    subtitle="查詢及管理聚會資料"
    :columns="columns"
    :rows="gatherings"
    :loading="loading"
    :page="page"
    :total="total"
    :total-pages="totalPages"
    v-model:search-value="searchInput"
    search-placeholder="輸入完整標籤名稱"
    :filters="filters"
    :sort-by="searchFilters.sortBy"
    :sort-order="searchFilters.sortOrder"
    @search="handleSearch"
    @update:filter="handleFilter"
    @sort-change="handleSort"
    @go-page="handlePageChange"
  >
    <template #cell="{ row: gathering, column, value }">
      <GatheringStatusBadge v-if="column.key === 'status'" :status="gathering.status" />

      <AppButton
        v-else-if="column.key === 'actions'"
        label="詳細資料"
        color="cyanLight"
        size="sm"
        @click="handleGatheringDetail(gathering.id)"
      />

      <template v-else>
        {{ value }}
      </template>
    </template>
  </SectionCard>
</template>
