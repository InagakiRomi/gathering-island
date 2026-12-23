import type { GatheringResponseDto } from '@/api/generated/types.gen'

/** 聚會狀態型別 */
export type GatheringStatus = GatheringResponseDto['status']

/** 聚會類型型別 */
export type GatheringType = GatheringResponseDto['type']

/** 聚會狀態對應文字 */
export const GATHERING_STATUS_TEXT_MAP: Record<GatheringStatus, string> = {
  OPEN: '報名中',
  UPCOMING: '即將開始',
  CLOSED: '已結束',
}

/** 聚會類型對應文字 */
export const GATHERING_TYPE_TEXT_MAP: Record<GatheringType, string> = {
  PARTY: '派對',
  MUSIC: '音樂',
  LEARNING: '學習',
  EXHIBITION: '展覽',
  TRAVEL: '旅行',
  SPORTS: '運動',
  GAME: '遊戲',
  FOOD: '美食',
  OTHER: '其他',
}
