<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'

import { tagsControllerDeleteTag, tagsControllerGetTags } from '@/api/generated/sdk.gen'
import type { TagResponseDto } from '@/api/generated/types.gen'

import AppButton from '@/components/common/button/AppButton.vue'
import SectionCard from '@/components/common/SectionCard.vue'
import AlertDialog from '@/components/common/AlertDialog.vue'

import { useErrorDialog, isGlobalErrorHandled } from '@/composables/useErrorDialog'

const router = useRouter()

// 錯誤視窗
const { showError } = useErrorDialog()

/** 標籤清單 */
const tags = ref<TagResponseDto[]>([])

/** 載入狀態 */
const loading = ref(false)

/** 分頁狀態 */
const PAGE_SIZE = 10
const page = ref(1)
const total = ref(0)
let latestRequestId = 0

/** 總頁數 */
const totalPages = computed(() => Math.max(1, Math.ceil(total.value / PAGE_SIZE)))

// 刪除標籤確認視窗
const pendingTag = ref<TagResponseDto | null>(null)
const confirmVisible = ref(false)
const deleting = ref(false)

// 刪除成功視窗
const successVisible = ref(false)
const successMessage = ref('')

/** 標籤表格欄位 */
const columns = [
  { key: 'id', label: 'ID' },
  {
    key: 'tagName',
    label: '標籤名稱',
    cellClass: 'max-w-80 truncate',
  },
  {
    key: 'usageCount',
    label: '使用次數',
    cellClass: 'tabular-nums',
  },
  { key: 'actions', label: '操作' },
] satisfies {
  key: keyof TagResponseDto | 'actions'
  label: string
  cellClass?: string
}[]

/** 取得標籤清單 */
async function loadTags(
  targetPage = page.value,
  errorMessage = '取得標籤清單失敗，請稍後再試',
): Promise<boolean> {
  const currentRoute = router.currentRoute.value
  const requestId = ++latestRequestId
  loading.value = true

  try {
    // 呼叫標籤清單 API
    const { data } = await tagsControllerGetTags({
      query: {
        page: targetPage,
        limit: PAGE_SIZE,
      },
      throwOnError: true,
    })

    // 避免較早的請求覆蓋新的查詢結果
    if (requestId !== latestRequestId || router.currentRoute.value !== currentRoute) return false

    if (!data) {
      showError(errorMessage)
      return false
    }

    // 目前頁碼超出總頁數時，重新查詢有效頁面
    const lastPage = Math.max(1, Math.ceil(data.total / PAGE_SIZE))

    if (targetPage > lastPage) {
      return await loadTags(lastPage, errorMessage)
    }

    // 更新標籤清單與分頁狀態
    tags.value = data.items
    page.value = data.page ?? targetPage
    total.value = data.total

    return true
  } catch (error) {
    // 離開目前頁面後不顯示錯誤
    if (requestId !== latestRequestId || router.currentRoute.value !== currentRoute) return false

    // 已由 API Interceptor 處理的錯誤，不重複顯示
    if (isGlobalErrorHandled(error)) return false

    showError(errorMessage)
    return false
  } finally {
    if (requestId === latestRequestId) loading.value = false
  }
}

/** 切換頁碼 */
async function handlePageChange(nextPage: number) {
  if (
    nextPage === page.value ||
    loading.value ||
    deleting.value ||
    nextPage < 1 ||
    nextPage > totalPages.value
  )
    return

  await loadTags(nextPage)
}

/** 開啟刪除標籤確認視窗 */
function openDeleteTagDialog(tag: TagResponseDto) {
  if (loading.value || deleting.value || confirmVisible.value || successVisible.value) return

  pendingTag.value = tag
  confirmVisible.value = true
}

/** 刪除標籤 */
async function handleDeleteTag() {
  const tag = pendingTag.value

  if (!tag || !confirmVisible.value || deleting.value) return

  const currentRoute = router.currentRoute.value
  deleting.value = true

  try {
    // 呼叫刪除標籤 API，由後端確認標籤是否仍被使用
    await tagsControllerDeleteTag({
      path: { id: tag.id },
      throwOnError: true,
    })

    if (router.currentRoute.value !== currentRoute) return

    // 刪除成功後關閉確認視窗
    confirmVisible.value = false
    pendingTag.value = null

    // 移除已刪除的標籤並更新總筆數
    tags.value = tags.value.filter((item) => item.id !== tag.id)
    total.value = Math.max(0, total.value - 1)

    // 重新取得標籤清單
    const loaded = await loadTags(
      Math.min(page.value, totalPages.value),
      '標籤已刪除，但更新標籤清單失敗，請重新整理頁面',
    )

    if (router.currentRoute.value !== currentRoute || !loaded) return

    // 顯示刪除成功視窗
    successMessage.value = `已刪除標籤「${tag.tagName}」`
    successVisible.value = true
  } catch (error) {
    if (router.currentRoute.value !== currentRoute) return

    // 關閉確認視窗
    confirmVisible.value = false

    // 已由 API Interceptor 處理的錯誤，不重複顯示
    if (isGlobalErrorHandled(error)) return

    if (axios.isAxiosError<{ message?: string }>(error)) {
      switch (error.response?.status) {
        case 404:
          showError('標籤不存在')
          return

        case 409:
          showError(error.response.data?.message || '此標籤仍被聚會使用，無法刪除')
          return
      }
    }

    showError('刪除標籤失敗，請稍後再試')
  } finally {
    deleting.value = false
    pendingTag.value = null
  }
}

/** 頁面初始化 */
onMounted(async () => {
  await loadTags()
})
</script>

<template>
  <SectionCard
    title="標籤管理"
    subtitle="查詢及管理標籤資料"
    :columns="columns"
    :rows="tags"
    :loading="loading"
    :page="page"
    :total="total"
    :total-pages="totalPages"
    @go-page="handlePageChange"
  >
    <template #cell="{ row: tag, column, value }">
      <AppButton
        v-if="column.key === 'actions'"
        size="sm"
        color="dangerLight"
        label="刪除"
        :disabled="loading || deleting"
        @click="openDeleteTagDialog(tag)"
      />

      <template v-else>
        {{ value }}
      </template>
    </template>
  </SectionCard>

  <!-- 刪除標籤確認視窗 -->
  <AlertDialog
    v-model:open="confirmVisible"
    variant="confirm"
    title="確認刪除標籤"
    :description="pendingTag ? `確定刪除「${pendingTag.tagName}」？` : ''"
    confirm-text="刪除"
    :show-confirm="true"
    :confirm-disabled="deleting"
    @confirm="handleDeleteTag"
  />

  <!-- 刪除成功視窗 -->
  <AlertDialog
    v-model:open="successVisible"
    variant="success"
    title="刪除成功"
    :description="successMessage"
  />
</template>
