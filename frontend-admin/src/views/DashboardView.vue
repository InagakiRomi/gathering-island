<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { CalendarDays, Tags, Users } from 'lucide-vue-next'
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Title,
  Tooltip,
  type ChartOptions,
} from 'chart.js'
import ChartDataLabels from 'chartjs-plugin-datalabels'
import {
  gatheringsControllerGetGatherings,
  usersControllerGetUsers,
  tagsControllerGetTags,
} from '@/api/generated/sdk.gen'
import type { GatheringsControllerGetGatheringsData } from '@/api/generated/types.gen'
import AppButton from '@/components/common/button/AppButton.vue'
import BarChartCard from '@/components/common/BarChartCard.vue'
import SectionCard from '@/components/common/SectionCard.vue'
import DashboardStatisticsCard from '@/components/common/DashboardStatisticsCard.vue'
import PieChartCard from '@/components/common/PieChartCard.vue'
import { useErrorDialog } from '@/composables/useErrorDialog'
import {
  GATHERING_STATUS_TEXT_MAP,
  GATHERING_TYPE_TEXT_MAP,
  type GatheringType,
} from '@/types/gatherings.types'

ChartJS.register(Title, Tooltip, Legend, CategoryScale, LinearScale, BarElement, ChartDataLabels)

type GatheringQuery = NonNullable<GatheringsControllerGetGatheringsData['query']>

const gatheringTypes = Object.keys(GATHERING_TYPE_TEXT_MAP) as GatheringType[]

/** 儀表板統計資料（皆使用後端回傳的 total） */
interface DashboardTotals {
  gatherings: number
  users: number
  tags: number
  open: number
  upcoming: number
  closed: number
  archived: number
  online: number
  types: number[]
}

const totals = ref<DashboardTotals>()
const loading = ref(true)
const { errorVisible, errorMessage } = useErrorDialog()
let controller: AbortController | undefined

/** 顯示錯誤訊息 */
function showError(message: string) {
  errorMessage.value = message
  errorVisible.value = true
}

/** 取得 API 回傳的總筆數 */
async function getTotal(request: Promise<{ data?: { total: number } }>): Promise<number> {
  const { data } = await request
  if (!data) throw new Error('未取得統計資料')
  return data.total
}

/** 依後端查詢條件取得聚會總筆數 */
function getGatheringTotal(query: GatheringQuery, signal: AbortSignal) {
  return getTotal(gatheringsControllerGetGatherings({
    query: { ...query, page: 1, limit: 1 },
    signal,
    throwOnError: true,
  }))
}

/** 查詢儀表板統計 */
async function fetchDashboard() {
  controller?.abort()
  const requestController = new AbortController()
  controller = requestController
  const { signal } = requestController
  loading.value = true

  try {
    const [gatherings, users, tags, open, upcoming, closed, archived, online, types] =
      await Promise.all([
        getGatheringTotal({}, signal),
        getTotal(usersControllerGetUsers({
          query: { page: 1, limit: 1 }, signal, throwOnError: true,
        })),
        getTotal(tagsControllerGetTags({
          query: { page: 1, limit: 1 }, signal, throwOnError: true,
        })),
        getGatheringTotal({ status: 'OPEN' }, signal),
        getGatheringTotal({ status: 'UPCOMING' }, signal),
        getGatheringTotal({ status: 'CLOSED' }, signal),
        getGatheringTotal({ isArchived: true }, signal),
        getGatheringTotal({ isArchived: false }, signal),
        Promise.all(gatheringTypes.map((type) => getGatheringTotal({ type }, signal))),
      ])

    if (signal.aborted) return

    totals.value = { gatherings, users, tags, open, upcoming, closed, archived, online, types }
  } catch {
    if (signal.aborted) return
    totals.value = undefined
    showError('取得儀表板資料失敗，請稍後再試')
    // 任一查詢失敗時停止其他尚未完成的請求
    requestController.abort()
  } finally {
    if (controller === requestController) loading.value = false
  }
}

onMounted(fetchDashboard)
onUnmounted(() => controller?.abort())

/** 儀表板統計卡片 */
const dashboardStatCards = computed(() => [
  {
    title: '聚會總數',
    icon: CalendarDays,
    iconWrapClass: 'bg-sky-500/15 text-sky-600 dark:bg-sky-400/15 dark:text-sky-300',
    value: totals.value?.gatherings ?? 0,
  },
  {
    title: '使用者總數',
    icon: Users,
    iconWrapClass: 'bg-violet-500/15 text-violet-600 dark:bg-violet-400/15 dark:text-violet-300',
    value: totals.value?.users ?? 0,
  },
  {
    title: '標籤總數',
    icon: Tags,
    iconWrapClass: 'bg-amber-500/15 text-amber-700 dark:bg-amber-400/12 dark:text-amber-300',
    value: totals.value?.tags ?? 0,
  },
])

/** 聚會狀態分佈 */
const activityMainPieChartData = computed(() => ({
  labels: [
    GATHERING_STATUS_TEXT_MAP.OPEN,
    GATHERING_STATUS_TEXT_MAP.UPCOMING,
    GATHERING_STATUS_TEXT_MAP.CLOSED,
  ],
  datasets: [{
    data: [totals.value?.open ?? 0, totals.value?.upcoming ?? 0, totals.value?.closed ?? 0],
    backgroundColor: ['#00b4d8', '#ffb300', '#ff6b35'],
    hoverOffset: 6,
  }],
}))

const TYPE_BAR_COLORS = [
  '#00b4d8', '#7209b7', '#4361ee', '#f72585', '#fb8500',
  '#2a9d8f', '#e9c46a', '#e76f51', '#6c757d',
]

/** 聚會類型分佈 */
const gatheringTypeBarChartData = computed(() => ({
  labels: gatheringTypes.map((type) => GATHERING_TYPE_TEXT_MAP[type]),
  datasets: [{
    data: totals.value?.types ?? gatheringTypes.map(() => 0),
    backgroundColor: TYPE_BAR_COLORS,
    borderRadius: 6,
    maxBarThickness: 28,
  }],
}))

/** 聚會類型長條圖顯示設定 */
const gatheringTypeBarChartOptions: ChartOptions<'bar'> = {
  indexAxis: 'y',
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      callbacks: {
        label: (context) => `數量: ${Number(context.parsed.x) || 0}`,
      },
    },
    datalabels: { display: false },
  },
  scales: {
    x: {
      beginAtZero: true,
      ticks: { precision: 0 },
      grid: { color: 'rgba(148, 163, 184, 0.2)' },
    },
    y: { grid: { display: false } },
  },
}

/** 聚會封存狀態分佈 */
const archiveStatusPieChartData = computed(() => ({
  labels: ['未封存', '已封存'],
  datasets: [{
    data: [totals.value?.online ?? 0, totals.value?.archived ?? 0],
    backgroundColor: ['#22c55e', '#94a3b8'],
    hoverOffset: 6,
  }],
}))
</script>

<template>
  <SectionCard title="儀表板" subtitle="查看目前各項資料統計">
    <div v-if="loading || totals" class="space-y-4">
      <!-- 統計卡片 -->
      <section class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <DashboardStatisticsCard
          v-for="card in dashboardStatCards"
          :key="card.title"
          :title="card.title"
          :icon="card.icon"
          :icon-wrap-class="card.iconWrapClass"
          :value="card.value"
          variant="white"
          :is-loading="loading"
        />
      </section>

      <!-- 圖表區 -->
      <section class="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <PieChartCard
          :title="`聚會狀態（${activityMainPieChartData.labels.join(' / ')}）`"
          :icon="CalendarDays"
          header-class="bg-sky-500/10 text-sky-900 dark:bg-sky-400/15 dark:text-sky-100"
          icon-wrap-class="bg-sky-500/15 text-sky-700 dark:bg-sky-300/20 dark:text-sky-100"
          :data="activityMainPieChartData"
          :is-loading="loading"
        />

        <BarChartCard
          title="聚會類型分佈（數量）"
          :icon="Tags"
          header-class="bg-violet-500/10 text-violet-900 dark:bg-violet-400/15 dark:text-violet-100"
          icon-wrap-class="bg-violet-500/15 text-violet-700 dark:bg-violet-300/20 dark:text-violet-100"
          :data="gatheringTypeBarChartData"
          :options="gatheringTypeBarChartOptions"
          :is-loading="loading"
        />

        <PieChartCard
          title="聚會封存狀態（未封存 / 已封存）"
          :icon="Users"
          header-class="bg-emerald-500/10 text-emerald-900 dark:bg-emerald-400/15 dark:text-emerald-100"
          icon-wrap-class="bg-emerald-500/15 text-emerald-700 dark:bg-emerald-300/20 dark:text-emerald-100"
          :data="archiveStatusPieChartData"
          :is-loading="loading"
        />
      </section>
    </div>

    <!-- 查詢失敗時不顯示為 0 筆 -->
    <div v-else class="flex flex-col items-center gap-4 py-8">
      <p class="text-sm text-muted-foreground">無法取得儀表板資料</p>
      <AppButton label="重新查詢" color="cyanLight" @click="fetchDashboard" />
    </div>
  </SectionCard>
</template>
