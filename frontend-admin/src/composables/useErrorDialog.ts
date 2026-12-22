import { ref } from 'vue'
import axios from 'axios'

const errorVisible = ref(false)
const errorMessage = ref('')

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

/** 判斷是否為全域錯誤 */
export function isGlobalError(error: unknown): boolean {
  if (!axios.isAxiosError(error)) return false

  return (
    error.code === 'ERR_NETWORK' ||
    error.code === 'ECONNABORTED' ||
    (error.response?.status ?? 0) >= 500
  )
}
