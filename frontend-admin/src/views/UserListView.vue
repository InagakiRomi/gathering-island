<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'

import { usersControllerGetUsers } from '@/api/generated/sdk.gen'
import type { UserResponseDto } from '@/api/generated/types.gen'

import AppButton from '@/components/common/button/AppButton.vue'
import SectionCard from '@/components/common/SectionCard.vue'

import { useErrorDialog, isGlobalErrorHandled } from '@/composables/useErrorDialog'
import { formatDateTime } from '@/utils/dateUtils'

const router = useRouter()

// 錯誤視窗
const { showError } = useErrorDialog()

/** 會員清單 */
const users = ref<UserResponseDto[]>([])

/** 載入狀態 */
const loading = ref(false)

/** 分頁狀態 */
const PAGE_SIZE = 10
const page = ref(1)
const total = ref(0)
let latestRequestId = 0

/** 總頁數 */
const totalPages = computed(() => Math.max(1, Math.ceil(total.value / PAGE_SIZE)))

/** 會員角色中文對照 */
const roleLabels: Record<UserResponseDto['role'], string> = {
  ADMIN: '管理員',
  USER: '一般會員',
}

/** 會員表格欄位 */
const columns = [
  { key: 'id', label: 'ID' },
  {
    key: 'email',
    label: '電子郵件',
    cellClass: 'max-w-75 truncate text-left!',
  },
  { key: 'displayName', label: '會員名稱' },
  {
    key: 'role',
    label: '角色',
    format: (row: UserResponseDto) => roleLabels[row.role],
  },
  {
    key: 'createdAt',
    label: '建立時間',
    cellClass: 'whitespace-nowrap',
    format: (row: UserResponseDto) => formatDateTime(row.createdAt),
  },
  {
    key: 'updatedAt',
    label: '更新時間',
    cellClass: 'whitespace-nowrap',
    format: (row: UserResponseDto) => formatDateTime(row.updatedAt),
  },
  { key: 'actions', label: '操作' },
] satisfies {
  key: keyof UserResponseDto | 'actions'
  label: string
  cellClass?: string
  format?: (row: UserResponseDto) => string
}[]

/** 取得會員清單 */
async function loadUsers(targetPage = page.value) {
  const currentRoute = router.currentRoute.value
  const requestId = ++latestRequestId
  loading.value = true

  try {
    // 呼叫會員清單 API
    const { data } = await usersControllerGetUsers({
      query: {
        page: targetPage,
        limit: PAGE_SIZE,
      },
      throwOnError: true,
    })

    // 避免較早的請求覆蓋新的查詢結果
    if (requestId !== latestRequestId || router.currentRoute.value !== currentRoute) return

    if (!data) {
      showError('取得會員清單失敗，請稍後再試')
      return
    }

    // 更新會員清單與分頁狀態
    users.value = data.items
    page.value = data.page ?? targetPage
    total.value = data.total
  } catch (error) {
    // 離開目前頁面後不顯示錯誤
    if (requestId !== latestRequestId || router.currentRoute.value !== currentRoute) return

    // 已由 API Interceptor 處理的錯誤，不重複顯示
    if (isGlobalErrorHandled(error)) return

    // 處理個別 API 錯誤
    if (axios.isAxiosError(error)) {
      switch (error.response?.status) {
        case 400:
          showError('會員查詢參數不正確')
          return
        case 403:
          showError('沒有權限查詢會員清單')
          return
      }
    }

    showError('取得會員清單失敗，請稍後再試')
  } finally {
    if (requestId === latestRequestId) loading.value = false
  }
}

/** 切換頁碼 */
async function handlePageChange(nextPage: number) {
  if (nextPage === page.value || loading.value || nextPage < 1 || nextPage > totalPages.value)
    return

  await loadUsers(nextPage)
}

/** 前往會員詳細頁面 */
function handleUserDetail(id: number) {
  router.push({
    name: 'user-detail',
    params: { id },
  })
}

/** 頁面初始化 */
onMounted(async () => {
  await loadUsers()
})
</script>

<template>
  <SectionCard
    title="會員管理"
    subtitle="查詢會員資料"
    :columns="columns"
    :rows="users"
    :loading="loading"
    :page="page"
    :total="total"
    :total-pages="totalPages"
    @go-page="handlePageChange"
  >
    <template #cell="{ row: user, column, value }">
      <AppButton
        v-if="column.key === 'actions'"
        label="詳細資料"
        color="cyanLight"
        size="sm"
        @click="handleUserDetail(user.id)"
      />

      <template v-else>
        {{ value }}
      </template>
    </template>
  </SectionCard>
</template>
