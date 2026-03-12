<template>
  <div class="glass-card p-4 flex-1 flex flex-col min-h-0">
    <div class="section-title justify-between items-center">
      <div class="flex items-center gap-2">
        <span class="iconify text-red-500 animate-ping" data-icon="material-symbols:warning-rounded"></span>
        <span>{{ config.title }}</span>
      </div>
      <span v-if="config.live" class="text-[10px] font-mono text-red-400">LIVE STREAMS</span>
    </div>
    <div class="flex-1 overflow-y-auto alarm-list space-y-3 pr-1">
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  config: {
    type: Object,
    default: () => ({
      title: '实时视频告警流水',
      live: true,
      items: [],
      specialAlarms: []
    })
  }
});
</script>

<style scoped>
</style>