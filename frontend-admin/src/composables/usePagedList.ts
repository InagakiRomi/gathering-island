import { computed, ref, shallowRef, watch, type ComputedRef, type Ref } from 'vue'
import { useErrorDialog } from '@/composables/useErrorDialog'

interface PageData<T> {
  items: T[]
  total: number
  page?: number
  limit?: number
}

/** 共用後端分頁查詢 */
export function usePagedList<T, Q extends { page?: number; limit?: number }>(
  query: ComputedRef<Q | null>,
  page: Ref<number>,
  request: (query: Q, signal: AbortSignal) => Promise<{ data?: PageData<T> }>,
  errorText: string,
) {
  const { errorVisible, errorMessage } = useErrorDialog()

  /** 沿用 LoginView 的錯誤顯示方式 */
  function showError(message: string) {
    errorMessage.value = message
    errorVisible.value = true
  }
  const items = shallowRef<T[]>([])
  const total = ref(0)
  const loading = ref(false)
  const failed = ref(false)
  const refreshKey = ref(0)

  const totalPages = computed(() =>
    Math.max(1, Math.ceil(total.value / (query.value?.limit ?? 10))),
  )

  function changePage(value: number) {
    if (!loading.value && value >= 1 && value <= totalPages.value) page.value = value
  }

  function refresh() {
    refreshKey.value += 1
  }

  async function fetchList(params: Q, signal: AbortSignal) {
    loading.value = true
    failed.value = false
    try {
      const { data } = await request(params, signal)
      if (signal.aborted) return

      if (!data) {
        failed.value = true
        items.value = []
        total.value = 0
        showError(errorText)
        return
      }

      items.value = data.items
      total.value = data.total

      // 刪除最後一筆或後端資料異動時，重新查詢有效頁面
      if (page.value > totalPages.value) page.value = totalPages.value
    } catch {
      if (signal.aborted) return
      failed.value = true
      items.value = []
      total.value = 0
      showError(errorText)
    } finally {
      if (!signal.aborted) loading.value = false
    }
  }

  watch(
    [query, refreshKey],
    ([params], _, onCleanup) => {
      // 尚未取得詳細資料或查詢條件時，不呼叫 API
      if (!params) {
        items.value = []
        total.value = 0
        loading.value = false
        failed.value = false
        return
      }

      const controller = new AbortController()
      onCleanup(() => controller.abort())
      void fetchList(params, controller.signal)
    },
    { immediate: true },
  )

  return { items, total, totalPages, loading, failed, changePage, refresh, showError }
}
