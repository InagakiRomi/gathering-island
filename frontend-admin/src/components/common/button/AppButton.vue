<script setup lang="ts">
import { Button } from '@/components/ui/button'

type ActionButtonColor =
  | 'light'
  | 'cyan'
  | 'cyanLight'
  | 'mint'
  | 'mintLight'
  | 'danger'
  | 'dangerLight'

withDefaults(
  defineProps<{
    label?: string
    type?: 'button' | 'submit' | 'reset'
    color?: ActionButtonColor
    disabled?: boolean
  }>(),
  {
    label: '返回',
    type: 'button',
    color: 'light',
    disabled: false,
  },
)

defineSlots<{
  leading?: () => unknown
}>()

const emit = defineEmits<{
  (event: 'click', value: MouseEvent): void
}>()

/** 按鈕配色 */
const buttonStyles = {
  light: {
    variant: 'outline',
    class: 'bg-card',
  },
  cyan: {
    variant: 'default',
    class: 'bg-island-ocean text-primary-foreground hover:bg-island-ocean/90',
  },
  cyanLight: {
    variant: 'outline',
    class:
      'bg-card border-island-ocean text-island-ocean hover:bg-island-ocean-hover-bg hover:text-island-ocean',
  },
  mint: {
    variant: 'default',
    class: 'bg-island-mint text-primary-foreground hover:bg-island-mint/90',
  },
  mintLight: {
    variant: 'outline',
    class:
      'bg-card border-island-mint text-island-mint hover:bg-island-mint-hover-bg hover:text-island-mint',
  },
  danger: {
    variant: 'destructive',
    class: 'text-primary-foreground',
  },
  dangerLight: {
    variant: 'outline',
    class:
      'bg-card border-destructive-border text-destructive hover:bg-destructive-hover-bg hover:border-destructive-hover-border hover:text-destructive',
  },
} as const
</script>

<template>
  <Button
    :variant="buttonStyles[color].variant"
    :type="type"
    :class="buttonStyles[color].class"
    :disabled="disabled"
    @click="emit('click', $event)"
  >
    <slot name="leading" />
    {{ label }}
  </Button>
</template>
