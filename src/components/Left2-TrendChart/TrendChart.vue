<template>
  <div class="glass-card p-4 flex-1 flex flex-col min-h-0">
    <div class="section-title justify-between items-center">
      <div class="flex items-center gap-2">
        <Icon icon="icon-park-solid:trend-two" class="text-cyan-400" />
        <span>{{ config.title }}</span>
      </div>
      <div v-if="loading" class="text-[10px] text-cyan-400 animate-pulse">加载中...</div>
      <div v-if="error" class="text-[10px] text-red-400">{{ error }}</div>
    </div>
    <div ref="chartRef" class="chart-container flex items-center justify-center">
      <div v-if="loading" class="text-sm text-cyan-400 animate-pulse">正在加载趋势数据...</div>
      <div v-if="error && !loading" class="text-sm text-red-400">{{ error }}</div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick } from 'vue';
import * as echarts from 'echarts';
import { Icon } from '@iconify/vue';

const props = defineProps({
  config: {
    type: Object,
    default: () => ({
      title: '7日告警数量趋势'
    })
  }
});

const chartRef = ref(null);
let chart = null;
const loading = ref(false);
const error = ref('');
const chartData = ref({
  dates: [],
  values: []
});

// 动态计算近7天的日期
function getLast7Days() {
  const dates = [];
  const today = new Date();
  
  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    dates.push(`${month}-${day}`);
  }
  
  return dates;
}

// 从API获取近7天告警数量趋势数据
async function fetchTrendData() {
  loading.value = true;
  error.value = '';
  
  try {
    console.log('开始获取近7天告警数量趋势数据...');
    
    // 计算近7天的日期范围
    const dates = getLast7Days();
    chartData.value.dates = dates;
    
    // 调用API（使用相对路径，通过Vite代理转发）
    const response = await fetch('/api/alarm/all');
    
    if (!response.ok) {
      throw new Error(`网络响应错误: ${response.status}`);
    }
    
    const data = await response.json();
    console.log('API返回数据:', data);
    
    // 解析数据并按日期分组
    if (data.code === 200 && Array.isArray(data.data)) {
      // 初始化每天的告警数量为0
      const dailyCounts = {};
      dates.forEach(date => {
        dailyCounts[date] = 0;
      });
      
      // 统计每天的告警数量
      data.data.forEach(alarm => {
        if (alarm.alarmTime) {
          // 提取日期部分 (MM-DD)
          const dateStr = alarm.alarmTime.substring(5, 10);
          if (dailyCounts.hasOwnProperty(dateStr)) {
            dailyCounts[dateStr]++;
          }
        }
      });
      
      // 生成values数组
      const values = dates.map(date => dailyCounts[date]);
      chartData.value.values = values;
      
      console.log('趋势数据:', chartData.value);
      
      // 更新图表
      updateChart();
    } else {
      throw new Error('API返回数据格式错误');
    }
  } catch (errorObj) {
    console.error('获取趋势数据失败:', errorObj);
    error.value = `获取数据失败: ${errorObj.message}`;
    // 使用默认数据
    chartData.value.dates = getLast7Days();
    chartData.value.values = [0, 0, 0, 0, 0, 0, 0];
    updateChart();
  } finally {
    loading.value = false;
  }
}

function initChart() {
  if (chartRef.value) {
    // 检查元素尺寸
    const width = chartRef.value.clientWidth;
    const height = chartRef.value.clientHeight;
    
    if (width > 0 && height > 0) {
      if (!chart) {
        chart = echarts.init(chartRef.value);
      }
      updateChart();
    } else {
      // 如果尺寸为0，延迟重试
      setTimeout(initChart, 100);
    }
  }
}

function updateChart() {
  if (chart && chartRef.value) {
    const option = {
      tooltip: { 
        trigger: 'axis', 
        backgroundColor: 'rgba(0, 11, 33, 0.8)', 
        borderColor: '#00b4ff', 
        textStyle: { color: '#ffffff' }
      },
      grid: { left: '3%', right: '4%', bottom: '3%', top: '10%', containLabel: true },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: chartData.value.dates,
        axisLine: { lineStyle: { color: '#0066ff' } },
        axisLabel: { color: '#66b3ff', fontSize: 10 }
      },
      yAxis: {
        type: 'value',
        splitLine: { lineStyle: { color: 'rgba(0, 102, 255, 0.2)', type: 'dashed' } },
        axisLine: { show: false },
        axisLabel: { color: '#66b3ff', fontSize: 10 }
      },
      series: [{
        name: '告警总数',
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: 6,
        itemStyle: { color: '#00b4ff' },
        lineStyle: { 
          width: 3, 
          shadowBlur: 15, 
          shadowColor: 'rgba(0, 180, 255, 0.6)',
          color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
            { offset: 0, color: '#00b4ff' },
            { offset: 1, color: '#00ffea' }
          ])
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(0, 180, 255, 0.4)' },
            { offset: 1, color: 'rgba(0, 180, 255, 0.1)' }
          ])
        },
        data: chartData.value.values
      }]
    };
    chart.setOption(option);
  }
}

function handleResize() {
  if (chart) {
    chart.resize();
  }
}

onMounted(() => {
  // 使用nextTick确保DOM元素已经渲染完成
  nextTick(() => {
    initChart();
    // 获取趋势数据
    fetchTrendData();
    
    // 每5分钟自动刷新数据
    setInterval(fetchTrendData, 5 * 60 * 1000);
  });
  
  window.addEventListener('resize', handleResize);
});

onUnmounted(() => {
  if (chart) {
    chart.dispose();
  }
  window.removeEventListener('resize', handleResize);
});
</script>

<style scoped>
</style>