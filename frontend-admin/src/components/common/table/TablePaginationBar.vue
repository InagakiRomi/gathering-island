<script setup lang="ts">
import { computed } from 'vue'
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination'

/** 分頁摘要文字格式 */
interface TablePaginationText {
  totalPrefix: string
  totalSuffix: string
}

/** 元件接收的外部資料 */
const props = withDefaults(defineProps<{
  total: number
  page: number
  totalPages: number
  text?: TablePaginationText
  prevButtonText?: string
  nextButtonText?: string
}>(), {
  text: () => ({ totalPrefix: '共', totalSuffix: '筆資料' }),
  prevButtonText: '上一頁',
  nextButtonText: '下一頁',
})

/** 分頁摘要文字 */
const paginationSummary = computed(
  () => `${props.text.totalPrefix} ${props.total} ${props.text.totalSuffix}`,
)

/** 元件對外發送的事件 */
const emit = defineEmits<{
  (event: 'go-page', page: number): void
}>()
</script>

<template>
  <!-- 分頁區塊 -->
  <div
    class="relative flex flex-col items-center gap-3 border-t bg-card/90 p-3 md:block md:min-h-14 md:p-4"
  >
    <!-- 分頁摘要 -->
    <p class="text-muted-foreground md:pr-4 md:text-left">
      {{ paginationSummary }}
    </p>

    <!-- 分頁控制 -->
    <Pagination
      :page="page"
      :total="totalPages"
      :items-per-page="1"
      :sibling-count="1"
      show-edges
      class="w-auto md:absolute md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2"
      @update:page="(value) => emit('go-page', Number(value))"
    >
      <PaginationContent v-slot="{ items }" class="gap-1">
        <!-- 上一頁 -->
        <PaginationPrevious
          class="h-9 border-input bg-card text-secondary-foreground hover:bg-accent hover:text-accent-foreground"
        >
          {{ prevButtonText }}
        </PaginationPrevious>

        <!-- 頁碼與省略號 -->
        <template v-for="(item, index) in items" :key="index">
          <PaginationItem
            v-if="item.type === 'page'"
            :value="item.value"
            :is-active="item.value === page"
            class="h-9 min-w-9"
            :class="
              item.value === page
                ? 'border-primary bg-primary text-primary-foreground hover:bg-primary-hover hover:text-primary-foreground'
                : 'border-input text-secondary-foreground hover:bg-accent hover:text-accent-foreground'
            "
          >
            {{ item.value }}
          </PaginationItem>

          <PaginationEllipsis v-else :index="index" class="text-island-mint-bright" />
        </template>

        <!-- 下一頁 -->
        <PaginationNext
          class="h-9 border-input bg-card text-secondary-foreground hover:bg-accent hover:text-accent-foreground"
        >
          {{ nextButtonText }}
        </PaginationNext>
      </PaginationContent>
    </Pagination>
  </div>
</template>
