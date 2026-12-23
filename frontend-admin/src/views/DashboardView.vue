<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { Bar, Pie } from 'vue-chartjs'
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip,
  type ChartData,
  type ChartOptions,
  type TooltipItem,
} from 'chart.js'
import ChartDataLabels, { type Context as DataLabelsContext } from 'chartjs-plugin-datalabels'
import { CalendarDays, Tags, Users } from 'lucide-vue-next'

import {
  gatheringsControllerGetGatherings,
  usersControllerGetUsers,
  tagsControllerGetTags,
} from '@/api/generated/sdk.gen'
import type { GatheringsControllerGetGatheringsData } from '@/api/generated/types.gen'
import AppButton from '@/components/common/button/AppButton.vue'
import SectionCard from '@/components/common/SectionCard.vue'
import { Card, CardContent, CardDescription, CardHeader } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { useErrorDialog } from '@/composables/useErrorDialog'
import {
  GATHERING_STATUS_TEXT_MAP,
  GATHERING_TYPE_TEXT_MAP,
  type GatheringType,
} from '@/types/gatherings.types'

ChartJS.register(
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
  ChartDataLabels,
)

type GatheringQuery = NonNullable<GatheringsControllerGetGatheringsData['query']>

/** 聚會類型 */
const gatheringTypes = Object.keys(GATHERING_TYPE_TEXT_MAP) as GatheringType[]

/** 儀表板統計資料 */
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

/** 圖表圖例項目 */
interface ChartLegendItem {
  label: string
  value: number
  color: string
}

const totals = ref<DashboardTotals>()
const loading = ref(true)

const { errorVisible, errorMessage } = useErrorDialog()

let controller: AbortController | undefined

/** 讀取 CSS 主題顏色 */
function getCssColor(variable: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(variable).trim()
}

/** 取得圖表顏色 */
function getChartColor(index: number): string {
  return getCssColor(`--chart-${index + 1}`)
}

/** 依照項目數量取得圖表配色 */
function getChartColors(count: number): string[] {
  return Array.from({ length: count }, (_, index) => getChartColor(index))
}

/** 顯示錯誤訊息 */
function showError(message: string) {
  errorMessage.value = message
  errorVisible.value = true
}

/** 取得 API 回傳的總筆數 */
async function getTotal(request: Promise<{ data?: { total: number } }>): Promise<number> {
  const { data } = await request

  if (!data) {
    throw new Error('未取得統計資料')
  }

  return data.total
}

/** 依後端查詢條件取得聚會總筆數 */
function getGatheringTotal(query: GatheringQuery, signal: AbortSignal) {
  return getTotal(
    gatheringsControllerGetGatherings({
      query: { ...query, page: 1, limit: 1 },
      signal,
      throwOnError: true,
    }),
  )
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
        getTotal(
          usersControllerGetUsers({
            query: { page: 1, limit: 1 },
            signal,
            throwOnError: true,
          }),
        ),
        getTotal(
          tagsControllerGetTags({
            query: { page: 1, limit: 1 },
            signal,
            throwOnError: true,
          }),
        ),
        getGatheringTotal({ status: 'OPEN' }, signal),
        getGatheringTotal({ status: 'UPCOMING' }, signal),
        getGatheringTotal({ status: 'CLOSED' }, signal),
        getGatheringTotal({ isArchived: true }, signal),
        getGatheringTotal({ isArchived: false }, signal),
        Promise.all(gatheringTypes.map((type) => getGatheringTotal({ type }, signal))),
      ])

    if (signal.aborted) return

    totals.value = {
      gatherings,
      users,
      tags,
      open,
      upcoming,
      closed,
      archived,
      online,
      types,
    }
  } catch {
    if (signal.aborted) return

    totals.value = undefined
    showError('取得儀表板資料失敗，請稍後再試')

    // 任一查詢失敗時停止其他尚未完成的請求
    requestController.abort()
  } finally {
    if (controller === requestController) {
      loading.value = false
    }
  }
}

onMounted(fetchDashboard)

onUnmounted(() => {
  controller?.abort()
})

/** 統計卡片資料 */
const dashboardStatCards = computed(() => [
  {
    title: '聚會總數',
    icon: CalendarDays,
    iconClass: 'bg-chart-1/10 text-chart-1',
    value: totals.value?.gatherings ?? 0,
  },
  {
    title: '使用者總數',
    icon: Users,
    iconClass: 'bg-chart-2/10 text-chart-2',
    value: totals.value?.users ?? 0,
  },
  {
    title: '標籤總數',
    icon: Tags,
    iconClass: 'bg-chart-3/10 text-chart-3',
    value: totals.value?.tags ?? 0,
  },
])

/** 聚會狀態分佈 */
const activityMainPieChartData = computed<ChartData<'pie'>>(() => ({
  labels: [
    GATHERING_STATUS_TEXT_MAP.OPEN,
    GATHERING_STATUS_TEXT_MAP.UPCOMING,
    GATHERING_STATUS_TEXT_MAP.CLOSED,
  ],
  datasets: [
    {
      data: [totals.value?.open ?? 0, totals.value?.upcoming ?? 0, totals.value?.closed ?? 0],
      backgroundColor: [getChartColor(0), getChartColor(6), getChartColor(7)],
      hoverOffset: 6,
    },
  ],
}))

/** 聚會類型分佈 */
const gatheringTypeBarChartData = computed<ChartData<'bar'>>(() => ({
  labels: gatheringTypes.map((type) => GATHERING_TYPE_TEXT_MAP[type]),
  datasets: [
    {
      data: totals.value?.types ?? gatheringTypes.map(() => 0),
      backgroundColor: getChartColors(gatheringTypes.length),
      borderRadius: 6,
      maxBarThickness: 28,
    },
  ],
}))

/** 聚會封存狀態分佈 */
const archiveStatusPieChartData = computed<ChartData<'pie'>>(() => ({
  labels: ['未封存', '已封存'],
  datasets: [
    {
      data: [totals.value?.online ?? 0, totals.value?.archived ?? 0],
      backgroundColor: [getChartColor(1), getChartColor(8)],
      hoverOffset: 6,
    },
  ],
}))

/** 將未知值轉為可用數字 */
function toFiniteNumber(value: unknown): number {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value
  }

  return 0
}

/** 解析圖例顏色 */
function resolveItemColor(colors: string | string[] | undefined, index: number): string {
  if (Array.isArray(colors)) {
    return colors[index] ?? getCssColor('--muted-foreground')
  }

  if (typeof colors === 'string' && colors.trim()) {
    return colors
  }

  return getCssColor('--muted-foreground')
}

/** 將圖表資料轉換成圖例清單 */
function getChartItems(data: ChartData<'bar'> | ChartData<'pie'>): ChartLegendItem[] {
  const labels = data.labels ?? []
  const dataset = data.datasets[0]
  const values = dataset?.data ?? []

  const backgroundColors = dataset?.backgroundColor as string | string[] | undefined

  return labels.map((label, index) => ({
    label: String(label),
    value: toFiniteNumber(values[index]),
    color: resolveItemColor(backgroundColors, index),
  }))
}

/** 聚會狀態圖例 */
const activityMainPieChartItems = computed(() => getChartItems(activityMainPieChartData.value))

/** 聚會類型圖例 */
const gatheringTypeBarChartItems = computed(() => getChartItems(gatheringTypeBarChartData.value))

/** 封存狀態圖例 */
const archiveStatusPieChartItems = computed(() => getChartItems(archiveStatusPieChartData.value))

/** 計算圖表資料總和 */
function getDatasetTotal(rawData: unknown[] | undefined): number {
  if (!Array.isArray(rawData)) {
    return 0
  }

  return rawData.reduce<number>((sum, current) => sum + toFiniteNumber(current), 0)
}

/** 格式化百分比 */
function formatPercentLabel(value: unknown, total: number): string {
  const current = toFiniteNumber(value)

  if (!total) {
    return '0%'
  }

  return `${((current / total) * 100).toFixed(1)}%`
}

/** 圓餅圖設定 */
const pieChartOptions = computed<ChartOptions<'pie'>>(() => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: false,
    },
    tooltip: {
      backgroundColor: getCssColor('--popover'),
      titleColor: getCssColor('--popover-foreground'),
      bodyColor: getCssColor('--popover-foreground'),
      borderColor: getCssColor('--border'),
      borderWidth: 1,
      callbacks: {
        label: (context: TooltipItem<'pie'>) => {
          const current = toFiniteNumber(context.parsed)
          const total = getDatasetTotal(context.dataset.data as unknown[])
          const percent = total ? ((current / total) * 100).toFixed(1) : '0.0'

          return `${context.label ?? ''}: ${current} (${percent}%)`
        },
      },
    },
    datalabels: {
      color: getCssColor('--primary-foreground'),
      font: {
        weight: 'bold',
        size: 12,
      },
      formatter: (value: unknown, context: DataLabelsContext) => {
        const total = getDatasetTotal(context.chart.data.datasets[0]?.data as unknown[] | undefined)

        return formatPercentLabel(value, total)
      },
    },
  },
}))

/** 長條圖設定 */
const barChartOptions = computed<ChartOptions<'bar'>>(() => ({
  indexAxis: 'y',
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: false,
    },
    tooltip: {
      backgroundColor: getCssColor('--popover'),
      titleColor: getCssColor('--popover-foreground'),
      bodyColor: getCssColor('--popover-foreground'),
      borderColor: getCssColor('--border'),
      borderWidth: 1,
      callbacks: {
        label: (context) => `數量: ${Number(context.parsed.x) || 0}`,
      },
    },
    datalabels: {
      display: false,
    },
  },
  scales: {
    x: {
      beginAtZero: true,
      ticks: {
        precision: 0,
        color: getCssColor('--muted-foreground'),
      },
      grid: {
        color: getCssColor('--border'),
      },
    },
    y: {
      ticks: {
        color: getCssColor('--muted-foreground'),
      },
      grid: {
        display: false,
      },
    },
  },
}))
</script>

<template>
  <SectionCard title="儀表板" subtitle="查看目前各項資料統計">
    <div v-if="loading || totals" class="space-y-4">
      <!-- 統計卡片 -->
      <section class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card
          v-for="card in dashboardStatCards"
          :key="card.title"
          class="gap-0 border-border bg-card py-0 text-card-foreground shadow-sm transition-all duration-200 ease-out hover:-translate-y-1 hover:shadow-md"
          :aria-busy="loading"
        >
          <CardContent class="p-5">
            <div class="flex items-center gap-4">
              <div
                :class="[
                  'flex size-11 shrink-0 items-center justify-center rounded-xl',
                  card.iconClass,
                ]"
                aria-hidden="true"
              >
                <component :is="card.icon" class="size-5" stroke-width="2" />
              </div>

              <div class="min-w-0 flex-1 space-y-1">
                <p class="text-sm font-medium leading-tight text-muted-foreground">
                  {{ card.title }}
                </p>

                <Skeleton v-if="loading" class="h-8 w-24" aria-hidden="true" />

                <p v-else class="text-2xl font-semibold tabular-nums">
                  {{ card.value.toLocaleString() }}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      <!-- 圖表區 -->
      <section class="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <!-- 聚會狀態圓餅圖 -->
        <Card class="gap-0 border-border bg-card py-0 shadow-sm">
          <CardHeader class="px-5 pb-0 pt-4">
            <div class="flex items-center gap-3 rounded-lg bg-muted/50 px-3 py-2">
              <div
                class="flex size-8 shrink-0 items-center justify-center rounded-md bg-chart-1/10 text-chart-1"
                aria-hidden="true"
              >
                <CalendarDays class="size-4" stroke-width="2" />
              </div>

              <CardDescription class="text-sm font-medium text-foreground">
                聚會狀態（{{ activityMainPieChartData.labels?.join(' / ') }}）
              </CardDescription>
            </div>
          </CardHeader>

          <CardContent class="px-5 pb-5 pt-3">
            <div class="h-72">
              <Pie v-if="!loading" :data="activityMainPieChartData" :options="pieChartOptions" />

              <Skeleton v-else class="h-full w-full rounded-lg" aria-hidden="true" />
            </div>

            <div
              v-if="!loading && activityMainPieChartItems.length"
              class="mt-4 flex flex-wrap justify-center gap-x-6 gap-y-2 text-center text-sm"
            >
              <div
                v-for="item in activityMainPieChartItems"
                :key="item.label"
                class="inline-flex items-center justify-center gap-2 text-muted-foreground"
              >
                <span
                  class="size-2.5 rounded-full"
                  :style="{ backgroundColor: item.color }"
                  aria-hidden="true"
                />
                <span>{{ item.label }}</span>
                <span class="text-base font-semibold text-foreground">
                  {{ item.value.toLocaleString() }}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <!-- 聚會類型長條圖 -->
        <Card class="gap-0 border-border bg-card py-0 shadow-sm">
          <CardHeader class="px-5 pb-0 pt-4">
            <div class="flex items-center gap-3 rounded-lg bg-muted/50 px-3 py-2">
              <div
                class="flex size-8 shrink-0 items-center justify-center rounded-md bg-chart-2/10 text-chart-2"
                aria-hidden="true"
              >
                <Tags class="size-4" stroke-width="2" />
              </div>

              <CardDescription class="text-sm font-medium text-foreground">
                聚會類型分佈（數量）
              </CardDescription>
            </div>
          </CardHeader>

          <CardContent class="px-5 pb-5 pt-3">
            <div class="h-96">
              <Bar v-if="!loading" :data="gatheringTypeBarChartData" :options="barChartOptions" />

              <Skeleton v-else class="h-full w-full rounded-lg" aria-hidden="true" />
            </div>

            <div
              v-if="!loading && gatheringTypeBarChartItems.length"
              class="mt-4 flex flex-wrap justify-center gap-x-6 gap-y-2 text-center text-sm"
            >
              <div
                v-for="item in gatheringTypeBarChartItems"
                :key="item.label"
                class="inline-flex items-center justify-center gap-2 text-muted-foreground"
              >
                <span
                  class="size-2.5 rounded-full"
                  :style="{ backgroundColor: item.color }"
                  aria-hidden="true"
                />
                <span>{{ item.label }}</span>
                <span class="text-base font-semibold text-foreground">
                  {{ item.value.toLocaleString() }}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <!-- 聚會封存狀態圓餅圖 -->
        <Card class="gap-0 border-border bg-card py-0 shadow-sm">
          <CardHeader class="px-5 pb-0 pt-4">
            <div class="flex items-center gap-3 rounded-lg bg-muted/50 px-3 py-2">
              <div
                class="flex size-8 shrink-0 items-center justify-center rounded-md bg-chart-3/10 text-chart-3"
                aria-hidden="true"
              >
                <Users class="size-4" stroke-width="2" />
              </div>

              <CardDescription class="text-sm font-medium text-foreground">
                聚會封存狀態（未封存 / 已封存）
              </CardDescription>
            </div>
          </CardHeader>

          <CardContent class="px-5 pb-5 pt-3">
            <div class="h-72">
              <Pie v-if="!loading" :data="archiveStatusPieChartData" :options="pieChartOptions" />

              <Skeleton v-else class="h-full w-full rounded-lg" aria-hidden="true" />
            </div>

            <div
              v-if="!loading && archiveStatusPieChartItems.length"
              class="mt-4 flex flex-wrap justify-center gap-x-6 gap-y-2 text-center text-sm"
            >
              <div
                v-for="item in archiveStatusPieChartItems"
                :key="item.label"
                class="inline-flex items-center justify-center gap-2 text-muted-foreground"
              >
                <span
                  class="size-2.5 rounded-full"
                  :style="{ backgroundColor: item.color }"
                  aria-hidden="true"
                />
                <span>{{ item.label }}</span>
                <span class="text-base font-semibold text-foreground">
                  {{ item.value.toLocaleString() }}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>

    <!-- 查詢失敗時不顯示為 0 筆 -->
    <div v-else class="flex flex-col items-center gap-4 py-8">
      <p class="text-sm text-muted-foreground">無法取得儀表板資料</p>

      <AppButton label="重新查詢" color="cyanLight" @click="fetchDashboard" />
    </div>
  </SectionCard>
</template>
