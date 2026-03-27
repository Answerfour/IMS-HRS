<template>
  <div class="glass-card p-4">
    <div class="section-title">
      <Icon icon="fluent:data-usage-24-filled" class="text-cyan-400" />
      <span>{{ config.title }}</span>
    </div>
    <div class="grid grid-cols-2 gap-4">
      <div v-for="(item, index) in config.items" :key="index" class="data-card">
        <p class="data-label">{{ item.label }}</p>
        <p class="data-value" :style="{ color: item.color || 'var(--primary-color)' }">{{ item.value }}</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { Icon } from '@iconify/vue';

const props = defineProps({
  config: {
    type: Object,
    default: () => ({
      title: '今日检测数据统计',
      items: [
        { label: '今日告警总数', value: '5,842', color: '#00b4ff' },
        { label: '区域入侵检测', value: '5,790', color: '#00ffea' },
        { label: '进站X人流密度', value: '52', color: '#ff3366' },
        { label: '出站X人流密度', value: '99.4%', color: '#ffcc00' },
        { label: '行为分析', value: '99.4%', color: '#0066ff' }
      ]
    })
  }
});
</script>
 
<style scoped>
</style>