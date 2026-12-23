<script setup lang="ts">
import { Card, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import LogoutButton from '@/components/common/button/LogoutButton.vue'
import logo from '@/assets/images/logo.png'
</script>

<template>
  <main class="flex min-h-dvh flex-col items-center justify-center p-6">
    <!-- Logo -->
    <img :src="logo" alt="聚會島 Logo" class="mb-6 h-auto w-80 max-w-full object-contain" />

    <Card class="w-full max-w-lg gap-8 p-8 md:p-12">
      <CardHeader class="gap-4 p-0 text-center">
        <CardTitle class="text-2xl font-semibold"> 無法進入後台 </CardTitle>

        <CardDescription class="text-base">
          此帳號沒有後台管理權限，無法使用管理功能
        </CardDescription>
      </CardHeader>

      <CardFooter class="justify-center p-0">
        <LogoutButton />
      </CardFooter>
    </Card>
  </main>
</template>
