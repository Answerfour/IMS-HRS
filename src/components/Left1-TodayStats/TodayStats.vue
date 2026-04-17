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
import { Icon } from '@iconify/vue/dist/offline';

const props = defineProps({
  config: {
    type: Object,
    default: () => ({
      title: '今日检测情况数据统计',
      items: [
        { label: '今日告警总数', value: '0', color: '#6366f1' },
        { label: '区域入侵检测', value: '0', color: '#10b981' },
        { label: '进站人流密度', value: '0', color: '#ef4444' },
        { label: '出站人流密度', value: '0', color: '#f59e0b' }
      ]
    })
  }
});

async function fetchAlarmAll() {
  try {
    console.log('开始获取全部告警数');
    console.log('API 地址:', 'http://127.0.0.1:8896/api/alarm/all');
    const response = await fetch('/api/alarm/all');
    console.log('API 响应状态:', response.status);
    if (!response.ok) {
      throw new Error(`网络响应错误：${response.status}`);
    }

    const data = await response.json();
    if (data.code === 200) {
      const totalAlarms = data.total || 0;
      console.log('全部告警数:', totalAlarms);
      const todayAlarmItem = props.config.items.find(item => item.label === '全部告警数');
      if (todayAlarmItem) {
        todayAlarmItem.value = totalAlarms.toLocaleString();
        console.log('已更新全部告警数:', todayAlarmItem.value);
      }
    } else {
      console.error('API 返回数据格式错误:', data);
    }
  } catch (errorObj) {
    console.error('获取全部报警信息失败:', errorObj);
  }
}

async function fetchAlarmToday() {
  try {
    console.log('开始获取今日告警数');
    console.log('API 地址:', 'http://127.0.0.1:8896/api/alarm/today');
    const response = await fetch('/api/alarm/today');
    console.log('API 响应状态:', response.status);
    if (!response.ok) {
      throw new Error(`网络响应错误：${response.status}`);
    }

    const data = await response.json();
    if (data.code === 200) {
      const totalAlarms = data.total || 0;
      console.log('今日告警数:', totalAlarms);
      const todayAlarmItem = props.config.items.find(item => item.label === '今日告警数');
      if (todayAlarmItem) {
        todayAlarmItem.value = totalAlarms.toLocaleString();
        console.log('已更新今日告警数:', todayAlarmItem.value);
      }
    } else {
      console.error('API 返回数据格式错误:', data);
    }
  } catch (errorObj) {
    console.error('获取今日报警信息失败:', errorObj);
  }
}

onMounted(() => {
  console.log('TodayStats 组件挂载，调用 fetchAlarmAll 函数');
  fetchAlarmAll();
  fetchAlarmToday();
  
  setInterval(() => {
    console.log('定时器触发，调用 fetchAlarmAll 函数');
    fetchAlarmAll();
    fetchAlarmToday();
  }, 30000);
});
</script>
 
<style scoped>
</style>