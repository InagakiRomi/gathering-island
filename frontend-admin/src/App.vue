<script setup lang="ts">
import Header from '@/components/layout/AppHeader.vue'
import Footer from '@/components/layout/AppFooter.vue'
import backgroundImage from '@/assets/images/background.jpg'
</script>

<template>
  <div
    class="flex min-h-dvh flex-col bg-cover bg-center bg-no-repeat bg-fixed text-foreground"
    :style="{
      backgroundImage: `linear-gradient(#ffffff33, #ffffff33), url(${backgroundImage})`,
    }"
  >
    <!-- 全站共用導覽列 -->
    <Header />

    <!-- 頁面內容 -->
    <main class="flex w-full flex-1 flex-col">
      <RouterView />
    </main>

    <!-- 全站共用頁尾 -->
    <Footer />
  </div>
</template>
