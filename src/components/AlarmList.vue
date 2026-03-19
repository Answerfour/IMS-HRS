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
      <!-- 直接显示告警列表 -->
      <div v-for="(alarm, index) in alarms" :key="index" class="alarm-item">
        <div class="absolute top-0 right-0 p-1 bg-red-600">
          <span class="text-[8px] font-bold text-white uppercase tracking-tighter">
            严重告警
          </span>
        </div>
        <div class="flex items-start gap-3">
          <div class="w-10 h-10 bg-slate-800 rounded flex flex-none overflow-hidden">
            <img :alt="alarm.camera_name" class="object-cover w-full h-full" :src="alarm.image_path || 'https://modao.cc/agent/placeholder.svg'"/>
          </div>
          <div class="flex-1">
            <p class="text-[11px] font-bold text-red-400">
              摄像头 {{ alarm.camera_name }} 检测到异常
            </p>
            <p class="text-[10px] text-slate-400 mt-1">设备: {{ alarm.camera_name }}</p>
            <p class="text-[10px] text-slate-400 mt-1">检测目标数: {{ alarm.target_count }}</p>
            <p class="text-[10px] text-slate-400 mt-1">持续时间: {{ alarm.duration.toFixed(2) }}秒</p>
            <p class="text-[10px] text-slate-500 font-mono mt-0.5">{{ formatTime(alarm.timestamp) }}</p>
          </div>
        </div>
        <div class="mt-2 flex justify-end gap-2">
          <button class="btn">即刻处置</button>
          <button class="btn btn-primary">查看录像</button>
        </div>
      </div>
      
      <!-- 无告警提示 -->
      <div v-if="alarms.length === 0" class="flex items-center justify-center h-40">
        <p class="text-sm text-slate-500">暂无告警信息</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';

const props = defineProps({
  config: {
    type: Object,
    default: () => ({
      title: '实时视频告警流水',
      live: true
    })
  }
});

// 直接初始化告警数据
const alarms = ref([
  {
    camera_id: 1,
    camera_name: "Camera 1",
    timestamp: "2026-03-16T15:13:18.516003",
    image_path: "alarm_records/cam0/alarm_20260316_151318.jpg",
    video_path: "alarm_records/cam0/alarm_20260316_151318.mp4",
    target_count: 2,
    boxes: [[100, 200, 300, 400]],
    duration: 2.389173746109009
  },
  {
    camera_id: 1,
    camera_name: "Camera 1",
    timestamp: "2026-03-16T14:45:32.123456",
    image_path: "alarm_records/cam0/alarm_20260316_144532.jpg",
    video_path: "alarm_records/cam0/alarm_20260316_144532.mp4",
    target_count: 1,
    boxes: [[150, 250, 350, 450]],
    duration: 1.876543219876543
  },
  {
    camera_id: 2,
    camera_name: "Camera 2",
    timestamp: "2026-03-16T13:22:45.678901",
    image_path: "alarm_records/cam1/alarm_20260316_132245.jpg",
    video_path: "alarm_records/cam1/alarm_20260316_132245.mp4",
    target_count: 3,
    boxes: [[100, 200, 300, 400], [150, 250, 350, 450], [200, 300, 400, 500]],
    duration: 3.141592653589793
  }
]);

console.log('初始告警数据:', alarms.value);
console.log('告警数量:', alarms.value.length);

// 格式化时间戳（显示本地时间）
function formatTime(timestamp) {
  const date = new Date(timestamp);
  // 检查时间是否合理（不超过当前时间太多）
  const now = new Date();
  const diff = date - now;
  const maxDiff = 24 * 60 * 60 * 1000; // 24小时
  
  if (diff > maxDiff) {
    // 如果时间超过当前时间太多，使用当前时间
    return now.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  }
  
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
}

// 从API获取告警信息
async function fetchAlarms() {
  console.log('fetchAlarms函数被调用');
  try {
    console.log('开始获取告警信息...');
    console.log('API地址:', 'http://192.168.137.5:8896/api/alarm/list');
    
    // 调用新的API（使用相对路径，通过Vite代理转发）
    const response = await fetch('/api/alarm/list');
    
    console.log('API响应状态:', response.status);
    console.log('API响应头:', response.headers);
    
    if (!response.ok) {
      throw new Error(`网络响应错误: ${response.status}`);
    }
    
    const data = await response.json();
    console.log('API返回数据:', data);
    
    // 解析新的数据格式
    if (data.code === 200 && data.data && Array.isArray(data.data.records)) {
      console.log('API数据格式正确，记录数量:', data.data.records.length);
      // 转换数据格式以适配组件
      const convertedAlarms = data.data.records.map(record => ({
        camera_id: record.cameraId,
        camera_name: record.cameraName,
        timestamp: record.alarmTime,
        image_path: record.photoUrl ? record.photoUrl.trim().replace(/`/g, '') : '',
        video_path: record.videoUrl ? record.videoUrl.trim().replace(/`/g, '') : '',
        target_count: record.targetCount,
        boxes: JSON.parse(record.boxesJson || '[]'),
        duration: record.duration
      }));
      
      // 去重处理，基于时间戳和摄像头ID
      const uniqueAlarms = [];
      const seen = new Set();
      
      convertedAlarms.forEach(alarm => {
        const key = `${alarm.camera_id}-${alarm.timestamp}`;
        if (!seen.has(key)) {
          seen.add(key);
          uniqueAlarms.push(alarm);
        }
      });
      
      console.log('转换后的数据:', convertedAlarms);
      console.log('去重后的数据:', uniqueAlarms);
      alarms.value = uniqueAlarms;
      console.log('API数据获取完成，告警数量:', uniqueAlarms.length);
    } else {
      console.error('API返回数据格式错误:', data);
    }
  } catch (error) {
    console.error('获取告警信息失败:', error);
    console.error('错误堆栈:', error.stack);
  }
}

// 组件挂载时获取数据
onMounted(() => {
  console.log('AlarmList组件挂载');
  console.log('挂载时告警数量:', alarms.value.length);
  
  // 立即从API获取数据
  console.log('准备调用fetchAlarms函数');
  fetchAlarms();
  
  // 每5秒自动刷新数据
  console.log('设置定时器，每5秒刷新一次数据');
  setInterval(() => {
    console.log('定时器触发，调用fetchAlarms函数');
    fetchAlarms();
  }, 5000);
});
</script>

<style scoped>
</style>