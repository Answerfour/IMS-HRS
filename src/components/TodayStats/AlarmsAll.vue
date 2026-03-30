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
import { ref, onMounted } from 'vue';
import { Icon } from '@iconify/vue';

const props = defineProps({
  config: {
    type: Object,
    default: () => ({
      title: '今日检测数据统计',
      items: [
        { label: '今日告警总数', value: '0', color: '#6366f1' },
        { label: '区域入侵检测', value: '0', color: '#10b981' },
        { label: '进站 X 人流密度', value: '0', color: '#ef4444' },
        { label: '出站 X 人流密度', value: '0', color: '#f59e0b' }
      ]
    })
  }
});

// 从 API 获取所有报警信息并更新今日告警总数
async function fetchAllAlarms() {
  try {
    console.log('开始获取所有报警信息...');
    console.log('API 地址:', 'http://localhost:8896/api/alarm/all');
    const response = await fetch('/api/alarm/all');
    console.log('API 响应状态:', response.status);
    if (!response.ok) {
      throw new Error(`网络响应错误：${response.status}`);
    }
    const data = await response.json();
    console.log('API 返回数据:', data);
    
    if (data.code === 200) {
      const totalAlarms = data.total || 0;
      console.log('报警信息总数:', totalAlarms);
      const todayAlarmItem = props.config.items.find(item => item.label === '今日告警总数');
      if (todayAlarmItem) {
        todayAlarmItem.value = totalAlarms.toLocaleString();
        console.log('已更新今日告警总数:', todayAlarmItem.value);
      }
    } else {
      console.error('API 返回数据格式错误:', data);
    }
  } catch (errorObj) {
    console.error('获取所有报警信息失败:', errorObj);
  }
}

onMounted(() => {
  console.log('TodayStats 组件挂载，调用 fetchAllAlarms 函数');
  fetchAllAlarms();
  
  setInterval(() => {
    console.log('定时器触发，调用 fetchAllAlarms 函数');
    fetchAllAlarms();
  }, 30000);
});
</script>
 
<style scoped>
</style>