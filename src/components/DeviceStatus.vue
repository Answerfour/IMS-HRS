<template>
  <div class="glass-card p-4 flex-1 flex flex-col min-h-0">
    <div class="section-title">
      <span class="iconify text-cyan-400" data-icon="material-symbols:settings-input-component"></span>
      <span>{{ config.title }}</span>
    </div>
    <div ref="chartRef" class="chart-container"></div>
    <div class="grid grid-cols-2 gap-2 mt-4">
      <div class="flex items-center gap-2 px-3 py-2 bg-slate-800/30 rounded">
        <span class="status-indicator status-error"></span>
        <span class="text-[10px] text-slate-400">离线设备: {{ config.status.offline }}</span>
      </div>
      <div class="flex items-center gap-2 px-3 py-2 bg-slate-800/30 rounded">
        <span class="status-indicator status-warning"></span>
        <span class="text-[10px] text-slate-400">满负荷: {{ config.status.fullLoad }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import * as echarts from 'echarts';

const props = defineProps({
  config: {
    type: Object,
    default: () => ({
      title: '设备点状态',
      data: [
        { value: 92, name: '在线', color: '#00b4ff' },
        { value: 5, name: '连接中断', color: '#66b3ff' },
        { value: 3, name: '硬件故障', color: '#ff3366' }
      ],
      status: {
        offline: 0,
        fullLoad: 2
      }
    })
  }
});

const chartRef = ref(null);
let chart = null;

onMounted(() => {
  chart = echarts.init(chartRef.value);
  const option = {
    tooltip: { 
      trigger: 'item',
      backgroundColor: 'rgba(0, 11, 33, 0.8)', 
      borderColor: '#00b4ff', 
      textStyle: { color: '#ffffff' }
    },
    legend: { show: false },
    series: [{
      name: '设备状态',
      type: 'pie',
      radius: ['40%', '70%'],
      avoidLabelOverlap: false,
      itemStyle: { 
        borderRadius: 4, 
        borderColor: '#000b21', 
        borderWidth: 2,
        color: function(params) {
          return props.config.data[params.dataIndex].color;
        }
      },
      label: { show: true, position: 'inside', formatter: '{d}%', fontSize: 10, color: '#ffffff' },
      emphasis: { 
        label: { show: true, fontSize: 14, fontWeight: 'bold' },
        itemStyle: {
          shadowBlur: 10,
          shadowColor: 'rgba(0, 180, 255, 0.5)'
        }
      },
      labelLine: { show: false },
      data: props.config.data
    }]
  };
  chart.setOption(option);
  
  window.addEventListener('resize', handleResize);
});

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