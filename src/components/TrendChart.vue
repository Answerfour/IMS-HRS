<template>
  <div class="glass-card p-4 flex-1 flex flex-col min-h-0">
    <div class="section-title">
      <span class="iconify text-cyan-400" data-icon="icon-park-solid:trend-two"></span>
      <span>{{ config.title }}</span>
    </div>
    <div class="chart-container"></div>
  </div>
</template>

<script setup>
const props = defineProps({
  config: {
    type: Object,
    default: () => ({
      title: '7日告警数量趋势'
    })
  }
});
</script>

<style scoped>
</style>