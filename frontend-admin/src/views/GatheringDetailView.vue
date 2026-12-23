<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import axios from 'axios'

import {
  gatheringsControllerGetGatheringById,
  participantsControllerGetGatheringParticipants,
  usersControllerGetUserById,
} from '@/api/generated/sdk.gen'
import type { GatheringResponseDto, UserResponseDto } from '@/api/generated/types.gen'

import AppButton from '@/components/common/button/AppButton.vue'
import SectionCard from '@/components/common/SectionCard.vue'
import GatheringStatusBadge from '@/components/common/GatheringStatusBadge.vue'
import NotebookInfoCard from '@/components/common/InfoCard/NotebookInfoCard.vue'
import SingleInfoCard from '@/components/common/InfoCard/SingleInfoCard.vue'
import ExpandableTableCard from '@/components/common/table/ExpandableTableCard.vue'
import { Badge } from '@/components/ui/badge'

import { useErrorDialog, isGlobalErrorHandled } from '@/composables/useErrorDialog'
import { formatDateTime } from '@/utils/dateUtils'
import { GATHERING_TYPE_TEXT_MAP } from '@/types/gatherings.types'

const route = useRoute()
const router = useRouter()
const { showError } = useErrorDialog()

/** 聚會 ID */
const gatheringId = computed(() => {
  const id = Number(route.params.id)
  return Number.isSafeInteger(id) && id > 0 ? id : null
})

/** 聚會與建立者資料 */
const gathering = ref<GatheringResponseDto | null>(null)
const loading = ref(false)
const creator = ref<UserResponseDto | null>(null)
const creatorLoading = ref(false)

/** 報名會員清單 */
const participants = ref<UserResponseDto[]>([])
const participantsLoading = ref(false)
const participantsFailed = ref(false)

/** 報名會員預覽及分頁 */
const PAGE_SIZE = 10
const page = ref(1)
const total = computed(() => participants.value.length)
const totalPages = computed(() => Math.max(1, Math.ceil(total.value / PAGE_SIZE)))

const pagedParticipants = computed(() => {
  const offset = (page.value - 1) * PAGE_SIZE
  return participants.value.slice(offset, offset + PAGE_SIZE)
})

/** 報名會員表格欄位 */
const participantColumns = [
  { key: 'id', label: '會員 ID' },
  { key: 'email', label: 'Email', cellClass: 'max-w-75 truncate text-left!' },
  { key: 'displayName', label: '會員名稱' },
  { key: 'actions', label: '操作' },
] satisfies {
  key: keyof UserResponseDto | 'actions'
  label: string
  cellClass?: string
}[]

/** 聚會時間資訊 */
const scheduleItems = computed(() =>
  gathering.value
    ? [
        { label: '聚會開始', value: formatDateTime(gathering.value.startTime) },
        { label: '報名截止', value: formatDateTime(gathering.value.deadline) },
      ]
    : [],
)

/** 系統時間資訊 */
const systemItems = computed(() =>
  gathering.value
    ? [
        { label: '建立時間', value: formatDateTime(gathering.value.createdAt) },
        { label: '最後更新', value: formatDateTime(gathering.value.updatedAt) },
      ]
    : [],
)

/** 查詢聚會建立者 */
async function loadCreator(id: number, signal: AbortSignal) {
  creatorLoading.value = true

  try {
    const { data } = await usersControllerGetUserById({
      query: { id },
      signal,
      throwOnError: true,
    })

    if (signal.aborted) return

    if (!data) {
      showError('取得建立者資料失敗，請稍後再試')
      return
    }

    creator.value = data
  } catch (error) {
    if (signal.aborted || isGlobalErrorHandled(error)) return

    if (axios.isAxiosError(error)) {
      switch (error.response?.status) {
        case 403:
          showError('無權限查詢此使用者')
          return
        case 404:
          showError('使用者不存在')
          return
      }
    }

    showError('取得建立者資料失敗，請稍後再試')
  } finally {
    if (!signal.aborted) creatorLoading.value = false
  }
}

/** 查詢報名會員完整清單 */
async function loadParticipants(id: number, signal: AbortSignal) {
  participantsLoading.value = true
  participantsFailed.value = false

  try {
    const { data } = await participantsControllerGetGatheringParticipants({
      path: { id },
      signal,
      throwOnError: true,
    })

    if (signal.aborted) return

    // SDK 目前未宣告回傳型別，依原有 API 陣列格式處理
    if (!Array.isArray(data)) {
      participantsFailed.value = true
      showError('取得報名會員資料失敗，請稍後再試')
      return
    }

    participants.value = data as UserResponseDto[]
    page.value = Math.min(page.value, totalPages.value)
  } catch (error) {
    if (signal.aborted) return

    participantsFailed.value = true

    if (isGlobalErrorHandled(error)) return

    showError('取得報名會員資料失敗，請稍後再試')
  } finally {
    if (!signal.aborted) participantsLoading.value = false
  }
}

/** 查詢聚會詳細資料 */
async function loadGathering(id: number, signal: AbortSignal) {
  loading.value = true

  try {
    const { data } = await gatheringsControllerGetGatheringById({
      path: { id },
      signal,
      throwOnError: true,
    })

    if (signal.aborted) return

    if (!data) {
      showError('取得聚會資料失敗，請稍後再試')
      return
    }

    gathering.value = data
    loading.value = false

    // 詳細資料取得成功後，同時載入建立者與報名會員
    await Promise.all([loadCreator(data.userId, signal), loadParticipants(id, signal)])
  } catch (error) {
    if (signal.aborted || isGlobalErrorHandled(error)) return

    if (axios.isAxiosError(error) && error.response?.status === 404) {
      showError('找不到此聚會')
    } else {
      showError('取得聚會資料失敗，請稍後再試')
    }
  } finally {
    if (!signal.aborted) loading.value = false
  }
}

/** 切換報名會員頁碼（前端分頁） */
function handlePageChange(nextPage: number) {
  if (
    participantsLoading.value ||
    nextPage === page.value ||
    nextPage < 1 ||
    nextPage > totalPages.value
  )
    return

  page.value = nextPage
}

/** 前往會員詳細頁面 */
function handleUserDetail(id: number) {
  router.push({ name: 'user-detail', params: { id } })
}

/** 進入頁面或切換聚會 ID 時重新載入 */
watch(
  [() => route.name, gatheringId],
  ([routeName, id], _, onCleanup) => {
    // 離開聚會詳細頁面時，不再驗證 ID 或顯示錯誤
    if (routeName !== 'gathering-detail') return

    const controller = new AbortController()
    onCleanup(() => controller.abort())

    gathering.value = null
    creator.value = null
    participants.value = []
    loading.value = false
    creatorLoading.value = false
    participantsLoading.value = false
    participantsFailed.value = false
    page.value = 1

    if (id === null) {
      showError('聚會 ID 不正確')
      return
    }

    void loadGathering(id, controller.signal)
  },
  { immediate: true, flush: 'sync' },
)
</script>

<template>
  <SectionCard
    title="聚會詳細"
    subtitle="查看聚會資訊與報名會員"
    :show-back-button="true"
    @back="router.push({ name: 'gatherings' })"
  >
    <div v-if="gatheringId === null" class="py-6 text-center text-muted-foreground">
      聚會 ID 無效
    </div>
    <div v-else-if="loading" class="py-6 text-center text-muted-foreground">載入中...</div>
    <div v-else-if="gathering" class="space-y-6">
      <!-- 聚會資料 -->
      <section class="space-y-4 rounded-xl border border-island-ocean-border p-4 sm:p-5">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="space-y-2">
            <div class="flex flex-wrap items-center gap-2">
              <Badge variant="outline">Gathering #{{ gathering.id }}</Badge>
              <Badge variant="secondary">{{ GATHERING_TYPE_TEXT_MAP[gathering.type] }}</Badge>
              <Badge v-if="gathering.isArchived" variant="outline">已封存</Badge>
            </div>
            <h2 class="text-2xl font-semibold text-foreground">{{ gathering.title }}</h2>
          </div>
          <GatheringStatusBadge :status="gathering.status" />
        </div>
        <p class="whitespace-pre-wrap wrap-break-word text-muted-foreground">
          {{ gathering.description || '尚未提供聚會描述' }}
        </p>
        <div class="space-y-2">
          <p class="text-sm font-medium">聚會標籤</p>
          <div class="flex flex-wrap gap-2">
            <Badge v-for="tag in gathering.tags" :key="tag" variant="outline">#{{ tag }}</Badge>
            <span v-if="!gathering.tags.length" class="text-sm text-muted-foreground">無標籤</span>
          </div>
        </div>
      </section>

      <!-- 聚會基本資訊 -->
      <section class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <SingleInfoCard title="名額上限">{{ gathering.participantNumbers }}</SingleInfoCard>
        <SingleInfoCard title="已報名人數">{{ gathering.currentParticipantCount }}</SingleInfoCard>
        <SingleInfoCard title="參加費用">${{ gathering.price }}</SingleInfoCard>
        <SingleInfoCard title="聚會地點" variant="location">{{
          gathering.location
        }}</SingleInfoCard>
      </section>

      <!-- 聚會建立者與時間資訊 -->
      <section class="grid gap-4 lg:grid-cols-2">
        <!-- 可點擊的聚會建立者 -->
        <button
          type="button"
          class="flex w-full flex-wrap items-center justify-between gap-3 rounded-xl border border-island-ocean-border bg-island-ocean-bg/40 p-4 text-left transition-colors duration-200 hover:border-island-ocean-hover-border hover:bg-island-ocean-hover-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 cursor-pointer sm:p-5 lg:col-span-2"
          @click="handleUserDetail(gathering.userId)"
        >
          <span class="flex min-w-0 flex-col gap-1">
            <span class="text-sm text-muted-foreground">
              聚會建立者 · ID {{ gathering.userId }}
            </span>

            <span class="text-lg font-semibold">
              {{ creatorLoading ? '載入中...' : creator?.displayName || '無法取得建立者名稱' }}
            </span>

            <span v-if="creator" class="wrap-break-word text-sm text-muted-foreground">
              {{ creator.email }}
            </span>
          </span>
        </button>

        <NotebookInfoCard title="時間資訊" description="聚會與報名時間" :items="scheduleItems" />

        <NotebookInfoCard title="系統資訊" description="建立與最後更新時間" :items="systemItems" />
      </section>

      <!-- 報名會員 -->
      <ExpandableTableCard
        :key="gathering.id"
        title="報名會員"
        :columns="participantColumns"
        :rows="pagedParticipants"
        :page="page"
        :total="total"
        :total-pages="totalPages"
        :loading="participantsLoading"
        :failed="participantsFailed"
        :total-text="`共 ${gathering.currentParticipantCount} 位會員`"
        empty-text="目前沒有報名會員"
        failed-text="無法取得報名會員資料"
        @go-page="handlePageChange"
      >
        <template #cell="{ row, column, value }">
          <AppButton
            v-if="column.key === 'actions'"
            label="詳細資料"
            color="cyanLight"
            @click="handleUserDetail(row.id)"
          />
          <template v-else>{{ value }}</template>
        </template>
      </ExpandableTableCard>
    </div>
    <div v-else class="py-6 text-center text-muted-foreground">無法取得聚會資料</div>
  </SectionCard>
</template>
