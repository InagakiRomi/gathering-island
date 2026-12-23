<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import axios from 'axios'

import {
  gatheringsControllerGetGatherings,
  usersControllerGetUserById,
} from '@/api/generated/sdk.gen'
import type { GatheringResponseDto, UserResponseDto } from '@/api/generated/types.gen'

import AppButton from '@/components/common/button/AppButton.vue'
import SectionCard from '@/components/common/SectionCard.vue'
import GatheringStatusBadge from '@/components/common/GatheringStatusBadge.vue'
import NotebookInfoCard from '@/components/common/NotebookInfoCard.vue'
import SingleInfoCard from '@/components/common/SingleInfoCard.vue'
import ExpandableTableCard from '@/components/common/table/ExpandableTableCard.vue'
import { Badge } from '@/components/ui/badge'

import { useErrorDialog, isGlobalErrorHandled } from '@/composables/useErrorDialog'
import { formatDateTime } from '@/utils/dateUtils'
import { GATHERING_TYPE_TEXT_MAP } from '@/types/gatherings.types'

const route = useRoute()
const router = useRouter()
const { showError } = useErrorDialog()

/** 會員 ID */
const userId = computed(() => {
  const id = Number(route.params.id)
  return Number.isSafeInteger(id) && id > 0 ? id : null
})

/** 會員資料 */
const user = ref<UserResponseDto | null>(null)
const loading = ref(false)

/** 建立的聚會 */
const gatherings = ref<GatheringResponseDto[]>([])
const gatheringsLoading = ref(false)
const gatheringsFailed = ref(false)
const PAGE_SIZE = 10
const page = ref(1)
const total = ref(0)
const totalPages = computed(() => Math.max(1, Math.ceil(total.value / PAGE_SIZE)))
let activeSignal: AbortSignal | undefined

/** 會員角色 */
const roleLabels: Record<UserResponseDto['role'], string> = {
  ADMIN: '管理員',
  USER: '一般會員',
}

/** 帳號時間資訊 */
const profileItems = computed(() =>
  user.value
    ? [
        { label: '建立時間', value: formatDateTime(user.value.createdAt) },
        { label: '最後更新', value: formatDateTime(user.value.updatedAt) },
      ]
    : [],
)

/** 建立的聚會表格欄位 */
const columns = [
  { key: 'id', label: 'ID' },
  { key: 'title', label: '聚會名稱', cellClass: 'max-w-55 truncate text-left!' },
  { key: 'type', label: '類型', format: (row: GatheringResponseDto) => GATHERING_TYPE_TEXT_MAP[row.type] },
  { key: 'status', label: '狀態' },
  { key: 'actions', label: '操作' },
] satisfies {
  key: keyof GatheringResponseDto | 'actions'
  label: string
  cellClass?: string
  format?: (row: GatheringResponseDto) => string
}[]

/** 確認請求仍屬於目前會員頁面 */
function isCurrentUser(id: number, signal: AbortSignal) {
  return !signal.aborted && route.name === 'user-detail' && userId.value === id
}

/** 查詢會員建立的聚會（後端分頁） */
async function loadGatherings(id: number, signal: AbortSignal, targetPage = 1): Promise<void> {
  if (!isCurrentUser(id, signal)) return
  gatheringsLoading.value = true
  gatheringsFailed.value = false

  try {
    const { data } = await gatheringsControllerGetGatherings({
      query: { userId: id, page: targetPage, limit: PAGE_SIZE },
      signal,
      throwOnError: true,
    })

    if (!isCurrentUser(id, signal)) return

    if (!data) {
      gatheringsFailed.value = true
      showError('取得會員建立的聚會失敗，請稍後再試')
      return
    }

    // 資料異動導致頁碼超出範圍時，重新取得有效頁面
    const lastPage = Math.max(1, Math.ceil(data.total / PAGE_SIZE))
    if (targetPage > lastPage) {
      await loadGatherings(id, signal, lastPage)
      return
    }

    gatherings.value = data.items
    total.value = data.total
    page.value = data.page ?? targetPage
  } catch (error) {
    if (!isCurrentUser(id, signal)) return
    gatheringsFailed.value = true
    if (isGlobalErrorHandled(error)) return
    showError('取得會員建立的聚會失敗，請稍後再試')
  } finally {
    if (isCurrentUser(id, signal)) gatheringsLoading.value = false
  }
}

/** 查詢會員詳細資料 */
async function loadUser(id: number, signal: AbortSignal) {
  loading.value = true

  try {
    const { data } = await usersControllerGetUserById({
      query: { id },
      signal,
      throwOnError: true,
    })

    if (!isCurrentUser(id, signal)) return

    if (!data) {
      showError('取得會員資料失敗，請稍後再試')
      return
    }

    user.value = data
    loading.value = false
    await loadGatherings(id, signal)
  } catch (error) {
    if (!isCurrentUser(id, signal) || isGlobalErrorHandled(error)) return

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

    showError('取得會員資料失敗，請稍後再試')
  } finally {
    if (isCurrentUser(id, signal)) loading.value = false
  }
}

/** 切換建立的聚會頁碼 */
async function handlePageChange(nextPage: number) {
  const id = user.value?.id
  if (
    id === undefined ||
    !activeSignal ||
    gatheringsLoading.value ||
    nextPage === page.value ||
    nextPage < 1 ||
    nextPage > totalPages.value
  ) return

  await loadGatherings(id, activeSignal, nextPage)
}

/** 前往聚會詳細頁面 */
function handleGatheringDetail(id: number) {
  router.push({ name: 'gathering-detail', params: { id } })
}

/** 進入頁面或切換會員 ID 時重新載入 */
watch(
  [() => route.name, userId],
  ([routeName, id], _, onCleanup) => {
    // 離開會員詳細頁面時，不驗證 ID 或顯示錯誤
    if (routeName !== 'user-detail') return

    const controller = new AbortController()
    activeSignal = controller.signal
    onCleanup(() => {
      controller.abort()
      activeSignal = undefined
    })

    user.value = null
    gatherings.value = []
    loading.value = false
    gatheringsLoading.value = false
    gatheringsFailed.value = false
    page.value = 1
    total.value = 0

    if (id === null) {
      showError('會員 ID 不正確')
      return
    }

    void loadUser(id, controller.signal)
  },
  { immediate: true, flush: 'sync' },
)
</script>

<template>
  <SectionCard title="會員詳細" subtitle="查看會員資料與建立的聚會">
    <template #actions>
      <AppButton label="返回會員列表" @click="router.push({ name: 'users' })" />
    </template>

    <div v-if="userId === null" class="py-6 text-center text-muted-foreground">
      會員 ID 無效
    </div>
    <div v-else-if="loading" class="py-6 text-center text-muted-foreground">載入中...</div>
    <div v-else-if="user" class="space-y-6">
      <!-- 會員資料 -->
      <section class="space-y-3 rounded-xl border border-island-ocean-border p-4 sm:p-5">
        <div class="flex flex-wrap items-center gap-2">
          <Badge variant="outline">User #{{ user.id }}</Badge>
          <Badge variant="secondary">{{ roleLabels[user.role] }}</Badge>
        </div>
        <h2 class="text-2xl font-semibold text-foreground">{{ user.displayName }}</h2>
      </section>

      <!-- 會員基本資訊 -->
      <section class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <SingleInfoCard title="Email" variant="location">{{ user.email }}</SingleInfoCard>
        <SingleInfoCard title="顯示名稱">{{ user.displayName }}</SingleInfoCard>
        <SingleInfoCard title="建立聚會數">{{
          gatheringsLoading ? '載入中...' : gatheringsFailed ? '查詢失敗' : total
        }}</SingleInfoCard>
      </section>

      <NotebookInfoCard title="帳號資訊" description="建立與最後更新時間" :items="profileItems" />

      <!-- 建立的聚會 -->
      <ExpandableTableCard
        :key="user.id"
        title="建立的聚會"
        :columns="columns"
        :rows="gatherings"
        :page="page"
        :total="total"
        :total-pages="totalPages"
        :loading="gatheringsLoading"
        :failed="gatheringsFailed"
        empty-text="查無建立的聚會"
        failed-text="無法取得建立的聚會資料"
        @go-page="handlePageChange"
      >
        <template #cell="{ row, column, value }">
          <GatheringStatusBadge v-if="column.key === 'status'" :status="row.status" />
          <AppButton
            v-else-if="column.key === 'actions'"
            label="詳細資料"
            color="cyanLight"
            size="sm"
            @click="handleGatheringDetail(row.id)"
          />
          <template v-else>{{ value }}</template>
        </template>
      </ExpandableTableCard>
    </div>
    <div v-else class="py-6 text-center text-muted-foreground">無法取得會員資料</div>
  </SectionCard>
</template>
