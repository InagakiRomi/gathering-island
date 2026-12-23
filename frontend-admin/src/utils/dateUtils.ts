import dayjs from 'dayjs'

/** 日期格式 */
export const DATE_FORMAT = 'YYYY/MM/DD'

/** 日期時間格式 */
export const DATETIME_FORMAT = 'YYYY/MM/DD HH:mm'

/** 格式化日期 */
export function formatDate(value: string | null, fallback = '無紀錄'): string {
  return value ? dayjs(value).format(DATE_FORMAT) : fallback
}

/** 格式化日期時間 */
export function formatDateTime(
  value: string | null,
  fallback = '無紀錄',
  format = DATETIME_FORMAT,
): string {
  return value ? dayjs(value).format(format) : fallback
}
