<script setup lang="ts">
import { Button } from '@/components/ui/button'

type ActionButtonColor = 'light' | 'cyan' | 'danger' | 'dangerLight'

withDefaults(
  defineProps<{
    label?: string
    type?: 'button' | 'submit' | 'reset'
    color?: ActionButtonColor
  }>(),
  {
    label: '返回',
    type: 'button',
    color: 'light',
  },
)

const emit = defineEmits<{
  (event: 'click'): void
}>()

// 按鈕配色
const buttonStyles = {
  light: {
    variant: 'outline',
    class: 'bg-card',
  },
  cyan: {
    variant: 'default',
    class: '',
  },
  danger: {
    variant: 'destructive',
    class: 'text-destructive-foreground',
  },
  dangerLight: {
    variant: 'outline',
    class:
      'bg-card border-destructive text-destructive hover:bg-destructive/10 hover:text-destructive',
  },
} as const
</script>

<template>
  <Button
    :variant="buttonStyles[color].variant"
    :type="type"
    :class="buttonStyles[color].class"
    @click="emit('click')"
  >
    {{ label }}
  </Button>
</template>
