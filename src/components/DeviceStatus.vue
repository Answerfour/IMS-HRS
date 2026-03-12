<template>
  <div class="glass-card p-4 flex-1 flex flex-col min-h-0">
    <div class="section-title">
      <span class="iconify text-cyan-400" data-icon="material-symbols:settings-input-component"></span>
      <span>{{ config.title }}</span>
    </div>
    <div class="chart-container"></div>
    <div class="grid grid-cols-2 gap-2 mt-4">
      <div class="flex items-center gap-2 px-3 py-2 bg-slate-800/30 rounded">
        <span class="status-indicator status-error"></span>
        <span class="text-[10px] text-slate-400">离线设备:</span>
      </div>
      <div class="flex items-center gap-2 px-3 py-2 bg-slate-800/30 rounded">
        <span class="status-indicator status-warning"></span>
        <span class="text-[10px] text-slate-400">满负荷:</span>
      </div>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  config: {
    type: Object,
    default: () => ({
      title: '设备点状态'
    })
  }
});
</script>

<style scoped>
</style>