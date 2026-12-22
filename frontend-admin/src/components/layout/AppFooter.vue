<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { Github } from 'lucide-vue-next'
import logo from '@/assets/images/personal-icon.png'

const year = new Date().getFullYear()
const githubUrl = 'https://github.com/InagakiRomi/gathering-island'
</script>

<template>
  <footer class="w-full border-t bg-card">
    <div class="flex w-full items-center justify-between gap-4 px-4 py-3 sm:px-6">
      <!-- Logo 與版權資訊 -->
      <div class="flex items-center gap-3">
        <img :src="logo" alt="Logo" class="size-10 rounded-md object-contain" />

        <p class="text-sm text-muted-foreground">
          © {{ year }} Gathering Island. All rights reserved.
        </p>
      </div>

      <!-- GitHub 連結 -->
      <Button
        variant="ghost"
        size="icon"
        class="text-muted-foreground hover:bg-accent hover:text-accent-foreground"
        as-child
      >
        <a :href="githubUrl" target="_blank" rel="noopener noreferrer" aria-label="GitHub">
          <Github class="size-5" />
        </a>
      </Button>
    </div>
  </footer>
</template>
