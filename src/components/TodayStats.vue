<template>
  <div class="glass-card p-4">
    <div class="section-title">
      <span class="iconify text-cyan-400" data-icon="fluent:data-usage-24-filled"></span>
      <span>{{ config.title }}</span>
    </div>
    <div class="grid grid-cols-2 gap-4">
      <div v-for="i in 4" :key="i" class="data-card">
        <p class="data-label"></p>
        <p class="data-value"></p>
      </div>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  config: {
    type: Object,
    default: () => ({
      title: '今日检测数据统计',
      items: []
    })
  }
});
</script>

<style scoped>
</style>