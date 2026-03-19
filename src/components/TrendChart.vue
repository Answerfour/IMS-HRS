<template>
  <div class="glass-card p-4 flex-1 flex flex-col min-h-0">
    <div class="section-title">
      <span class="iconify text-cyan-400" data-icon="icon-park-solid:trend-two"></span>
      <span>{{ config.title }}</span>
    </div>
    <div ref="chartRef" class="chart-container"></div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick } from 'vue';
import * as echarts from 'echarts';

const props = defineProps({
  config: {
    type: Object,
    default: () => ({
      title: '7日告警数量趋势',
      data: {
        dates: ['03-05', '03-06', '03-07', '03-08', '03-09', '03-10', '03-11'],
        values: [1200, 3100, 2500, 4800, 4200, 5100, 5842]
      }
    })
  }
});

const chartRef = ref(null);
let chart = null;

onMounted(() => {
  // 使用nextTick确保DOM元素已经渲染完成
  nextTick(() => {
    initChart();
  });
  
  window.addEventListener('resize', handleResize);
});

function initChart() {
  if (chartRef.value) {
    // 检查元素尺寸
    const width = chartRef.value.clientWidth;
    const height = chartRef.value.clientHeight;
    
    if (width > 0 && height > 0) {
      chart = echarts.init(chartRef.value);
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
          data: props.config.data.dates,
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
          data: props.config.data.values
        }]
      };
      chart.setOption(option);
    } else {
      // 如果尺寸为0，延迟重试
      setTimeout(initChart, 100);
    }
  }
}

function handleResize() {
  if (chart) {
    chart.resize();
  }
}

onUnmounted(() => {
  if (chart) {
    chart.dispose();
  }
  window.removeEventListener('resize', handleResize);
});
</script>

<style scoped>
</style>