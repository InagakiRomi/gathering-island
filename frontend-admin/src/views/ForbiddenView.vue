<script setup lang="ts">
import LogoutButton from '@/components/common/button/LogoutButton.vue'
</script>

<template>
  <main class="flex min-h-dvh flex-col items-center justify-center gap-6 p-6">
    <div class="space-y-2 text-center">
      <h1 class="text-2xl font-semibold">無法進入後台</h1>

      <p class="text-muted-foreground">此帳號沒有後台管理權限，無法使用管理功能</p>
    </div>

    <LogoutButton />
  </main>
</template>
