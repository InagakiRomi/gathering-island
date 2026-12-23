import { ref } from 'vue'
import axios from 'axios'

/** 共用錯誤視窗狀態 */
const errorVisible = ref(false)
const errorMessage = ref('')

/** 已由全域處理的錯誤 */
const handledErrors = new WeakSet<object>()

/** 共用錯誤視窗 */
export function useErrorDialog() {
  /** 顯示錯誤訊息 */
  function showError(message: string) {
    errorMessage.value = message
    errorVisible.value = true
  }

  return {
    errorVisible,
    errorMessage,
    showError,
  }
}

/** 判斷是否屬於全域錯誤 */
export function isGlobalError(error: unknown): boolean {
  if (!axios.isAxiosError(error)) return false

  return (
    error.code === 'ERR_NETWORK' ||
    error.code === 'ECONNABORTED' ||
    (error.response?.status ?? 0) >= 500
  )
}

/** 標記已由全域處理的錯誤 */
export function markGlobalErrorHandled(error: unknown) {
  if (typeof error === 'object' && error !== null) {
    handledErrors.add(error)
  }
}

/** 確認錯誤是否已由全域處理 */
export function isGlobalErrorHandled(error: unknown): boolean {
  return typeof error === 'object' && error !== null && handledErrors.has(error)
}
