<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { LayoutDashboard, CalendarDays, Users, Tags, Menu } from 'lucide-vue-next'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { useAuthStore } from '@/stores/authStore'
import LogoutButton from '@/components/common/button/LogoutButton.vue'
import logo from '@/assets/images/logo.png'

const authStore = useAuthStore()

// Logo 跳轉路由
const logoRoute = computed(() => ({
  name: authStore.isAdmin ? 'dashboard' : 'login',
}))

// 導覽選單
const navItems = [
  { label: '儀表板', name: 'dashboard', icon: LayoutDashboard },
  { label: '聚會管理', name: 'gatherings', icon: CalendarDays },
  { label: '會員管理', name: 'users', icon: Users },
  { label: '標籤管理', name: 'tags', icon: Tags },
] as const

// 手機版選單狀態
const isMobileMenuOpen = ref(false)

// 關閉手機版選單
function closeMobileMenu() {
  isMobileMenuOpen.value = false
}

// 失去管理員權限時關閉手機版選單
watch(
  () => authStore.isAdmin,
  (isAdmin) => {
    if (!isAdmin) {
      closeMobileMenu()
    }
  },
)
</script>

<template>
  <header class="w-full border-b bg-card">
    <div class="mx-auto flex min-h-16 max-w-7xl items-center px-4 sm:px-6 lg:px-8">
      <!-- 品牌 Logo -->
      <RouterLink :to="logoRoute" class="flex shrink-0 items-center">
        <img :src="logo" alt="Gathering Island Logo" class="h-12 w-auto object-contain" />
      </RouterLink>

      <!-- 管理員導覽功能 -->
      <template v-if="authStore.isAdmin">
        <!-- 桌面版導覽列 -->
        <nav class="ml-6 hidden items-center gap-4 lg:flex">
          <RouterLink
            v-for="item in navItems"
            :key="item.name"
            :to="{ name: item.name }"
            class="inline-flex items-center gap-2 px-2 py-3 text-sm text-foreground bg-[linear-gradient(currentColor,currentColor)] bg-no-repeat bg-position-[0_100%] bg-size-[0%_2px] transition-all duration-300 ease-out hover:text-primary hover:bg-size-[100%_2px] [&.router-link-active]:font-semibold [&.router-link-active]:text-primary [&.router-link-active]:bg-size-[100%_2px]"
          >
            <component :is="item.icon" class="size-4" />
            <span>{{ item.label }}</span>
          </RouterLink>
        </nav>

        <!-- 桌面版登出按鈕 -->
        <div class="ml-auto hidden lg:flex">
          <LogoutButton />
        </div>

        <!-- 手機版選單 -->
        <Sheet v-model:open="isMobileMenuOpen">
          <SheetTrigger as-child>
            <button
              type="button"
              class="ml-auto flex size-10 items-center justify-center rounded-md text-foreground transition-colors hover:bg-accent hover:text-accent-foreground lg:hidden"
              aria-label="開啟選單"
            >
              <Menu class="size-5" />
            </button>
          </SheetTrigger>

          <SheetContent side="right" class="w-70 bg-card sm:w-80">
            <SheetHeader>
              <SheetTitle class="font-heading text-lg text-island-title"> 管理選單 </SheetTitle>
            </SheetHeader>

            <!-- 手機版導覽列 -->
            <nav class="mt-6 flex flex-col gap-3">
              <RouterLink
                v-for="item in navItems"
                :key="item.name"
                :to="{ name: item.name }"
                class="flex w-full items-center gap-2 rounded-md px-4 py-3 text-sm text-foreground transition-colors duration-300 hover:bg-accent hover:text-accent-foreground [&.router-link-active]:bg-island-ocean-bg [&.router-link-active]:font-semibold [&.router-link-active]:text-island-ocean"
                @click="closeMobileMenu"
              >
                <component :is="item.icon" class="size-4" />
                <span>{{ item.label }}</span>
              </RouterLink>
            </nav>

            <!-- 手機版登出按鈕 -->
            <div class="mt-auto border-t p-4">
              <LogoutButton class="w-full" />
            </div>
          </SheetContent>
        </Sheet>
      </template>
    </div>
  </header>
</template>
