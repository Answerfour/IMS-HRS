<template>
  <div class="glass-card p-4 flex-1 flex flex-col min-h-0">
    <div class="section-title justify-between items-center">
      <div class="flex items-center gap-2">
        <Icon icon="material-symbols:warning-rounded" class="text-red-500 animate-ping" />
        <span>{{ config.title }}</span>
      </div>
      <div class="flex items-center gap-2">
        <span v-if="config.live" class="text-[10px] font-mono text-red-400">LIVE STREAMS</span>
        <span v-if="loading" class="text-[10px] text-cyan-400 animate-pulse">加载中...</span>
      </div>
    </div>
    <div class="flex-1 overflow-y-auto alarm-list space-y-3 pr-1">
      <!-- 直接显示告警列表 -->
      <div v-for="(alarm, index) in alarms" :key="`${alarm.camera_id}-${alarm.timestamp}`" class="alarm-item relative">
        <!-- 闪烁的告警提示 -->
        <div v-if="!alarm.handled" class="absolute top-0 right-0 p-1 bg-red-600 animate-blink">
          <span class="text-[8px] font-bold text-white uppercase tracking-tighter">
            严重告警
          </span>
        </div>
        <div class="flex items-start gap-3">
          <div class="w-16 h-10 bg-slate-800 rounded flex flex-none overflow-hidden"></div>
          <div class="flex-1">
            <p class="text-[11px] font-bold text-red-400">
              摄像头 {{ alarm.camera_name }} 检测到异常
            </p>
            <p class="text-[10px] text-slate-400 mt-1">设备: {{ alarm.camera_name }}</p>
            <p class="text-[10px] text-slate-400 mt-1">检测目标数: {{ alarm.target_count }}</p>
            <p class="text-[10px] text-slate-400 mt-1">持续时间: {{ formatDuration(alarm.duration) }}</p>
            <p class="text-[10px] text-slate-500 font-mono mt-0.5">{{ formatTime(alarm.timestamp) }}</p>
          </div>
        </div>
        <div class="mt-2 flex justify-end gap-2">
          <button class="btn" @click="handleAlarm(alarm)">即刻处置</button>
          <button class="btn btn-primary" @click="playVideo(alarm, alarm.video_path)">查看录像</button>
        </div>
      </div>
      
      <!-- 无告警提示 -->
      <div v-if="alarms.length === 0 && !loading" class="flex items-center justify-center h-40">
        <p class="text-sm text-slate-500">暂无告警信息</p>
      </div>
      
      <!-- 加载中提示 -->
      <div v-if="loading" class="flex items-center justify-center h-40">
        <p class="text-sm text-cyan-400 animate-pulse">正在加载告警信息...</p>
      </div>
      
      <!-- 错误提示 -->
      <div v-if="error && alarms.length === 0" class="flex items-center justify-center h-40">
        <p class="text-sm text-red-400">{{ error }}</p>
      </div>
    </div>
    
    <!-- 图片弹窗 -->
    <div v-if="showImageModal" class="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
      <div class="glass-card max-w-2xl max-h-[80vh] flex flex-col">
        <div class="bg-slate-900/60 p-4 border-b border-cyan-500/30 flex items-center justify-between">
          <h2 class="text-sm font-bold tracking-tight">告警图片</h2>
          <button class="w-8 h-8 rounded bg-cyan-900/60 border border-cyan-400 hover:bg-cyan-600 flex items-center justify-center text-sm text-cyan-300 transition-all shadow-[0_0_8px_rgba(0,180,255,0.5)]" @click="showImageModal = false">
            <Icon icon="material-symbols:close-rounded" />
          </button>
        </div>
        <div class="flex-1 p-4 flex items-center justify-center">
          <img v-if="currentImage" :src="currentImage" :alt="'告警图片'" class="max-w-full max-h-[60vh] object-contain" />
          <p v-else class="text-sm text-slate-400">无图片信息</p>
        </div>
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
      title: '实时视频告警流水',
      live: true
    })
  }
});

// 告警数据状态
const alarms = ref([]);
const loading = ref(false);
const error = ref('');

// 图片弹窗状态
const showImageModal = ref(false);
const currentImage = ref('');

// 已处理告警的映射，用于持久化存储
let handledAlarmsMap = new Map();

console.log('AlarmList组件初始化');

// 格式化时间戳（显示API返回的原始时间）
function formatTime(timestamp) {
  if (!timestamp) return '无时间数据';
  
  // 直接解析API返回的alarmTime字段，不做时区转换
  const date = new Date(timestamp);
  // 确保正确处理时间字符串，使用本地时间显示
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
}

// 格式化持续时间
function formatDuration(duration) {
  if (duration === undefined || duration === null) return '0秒';
  return `${Number(duration).toFixed(2)}秒`;
}

// 播放视频
function playVideo(alarm, videoUrl) {
  // 标记告警为已处理
  alarm.handled = true;
  
  // 更新localStorage
  const key = `${alarm.camera_id}-${alarm.timestamp}`;
  handledAlarmsMap.set(key, true);
  localStorage.setItem('handledAlarms', JSON.stringify(Array.from(handledAlarmsMap.entries())));
  
  if (!videoUrl) {
    alert('视频链接不存在');
    return;
  }
  
  // 打开新窗口播放视频
  window.open(videoUrl, '_blank');
}

// 处理告警
function handleAlarm(alarm) {
  // 标记告警为已处理
  alarm.handled = true;
  
  // 更新localStorage
  const key = `${alarm.camera_id}-${alarm.timestamp}`;
  handledAlarmsMap.set(key, true);
  localStorage.setItem('handledAlarms', JSON.stringify(Array.from(handledAlarmsMap.entries())));
  
  // 显示图片弹窗
  if (alarm.image_path) {
    currentImage.value = alarm.image_path;
    showImageModal.value = true;
  } else {
    alert('无图片信息');
  }
}

// 从API获取告警信息
async function fetchAlarmList() {
  console.log('fetchAlarmList function called');
  loading.value = true;
  error.value = '';
  
  try {
    console.log('Starting to fetch alarmlist information...');
    console.log('API address:', 'http://127.0.0.1:8896/api/alarm/list');
    
    // 调用新的API（使用相对路径，通过Vite代理转发）
    const response = await fetch('/api/alarm/list');
    
    console.log('API response status:', response.status);
    if (!response.ok) {
      throw new Error(`Network response error: ${response.status}`);
    }
    
    const data = await response.json();
    console.log('API response data:', data);

    // 解析新的数据格式
    if (data.code === 200 && data.data && Array.isArray(data.data.records)) {
      console.log('API data format is correct, records count:', data.data.records.length);
      
      // 转换数据格式以适配组件
      const convertedAlarms = data.data.records.map(record => {
        const key = `${record.cameraId}-${record.alarmTime}`;
        
        // // 替换 URL
        // let photoUrl = record.photoUrl || '';
        // let videoUrl = record.videoUrl || '';
        // if (photoUrl) {
        //   photoUrl = photoUrl.replace('http://host.docker.internal:9000', 'http://127.0.0.1:9001');
        // }
        // if (videoUrl) {
        //   videoUrl = videoUrl.replace('http://host.docker.internal:9000', 'http://127.0.0.1:9001');
        // }

        return {
          camera_id: record.cameraId,
          camera_name: record.cameraName,
          timestamp: record.alarmTime,
          image_path: record.photoUrl ? record.photoUrl.trim().replace(/`/g, '') : '',
          video_path: record.videoUrl ? record.videoUrl.trim().replace(/`/g, '') : '',
          target_count: record.targetCount,
          boxes: JSON.parse(record.boxesJson || '[]'),
          duration: record.duration,
          handled: handledAlarmsMap.has(key) // 使用持久化的处理状态
        };
      });
      
      // 按告警时间降序排序，获取最新的10条记录
      const sortedAlarms = convertedAlarms
        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
        .slice(0, 10);
      
      // 去重处理，基于时间戳和摄像头ID
      const uniqueAlarms = [];
      const seen = new Set();
      
      sortedAlarms.forEach(alarm => {
        const key = `${alarm.camera_id}-${alarm.timestamp}`;
        if (!seen.has(key)) {
          seen.add(key);
          uniqueAlarms.push(alarm);
        }
      });
      
      console.log('转换后的数据:', convertedAlarms);
      console.log('排序后的数据:', sortedAlarms);
      console.log('去重后的数据:', uniqueAlarms);
      alarms.value = uniqueAlarms;
      console.log('API数据获取完成，告警数量:', uniqueAlarms.length);
    } else {
      console.error('API返回数据格式错误:', data);
      error.value = '数据格式错误';
    }
  } catch (errorObj) {
    console.error('获取告警信息失败:', errorObj);
    error.value = `获取数据失败: ${errorObj.message}`;
  } finally {
    loading.value = false;
  }
}

// 组件挂载时获取数据
onMounted(() => {
  console.log('AlarmList组件挂载');
  
  // 从localStorage恢复已处理的告警状态
  const savedHandledAlarms = localStorage.getItem('handledAlarms');
  if (savedHandledAlarms) {
    try {
      handledAlarmsMap = new Map(JSON.parse(savedHandledAlarms));
      console.log('从localStorage恢复已处理告警状态:', handledAlarmsMap.size);
    } catch (error) {
      console.error('解析localStorage数据失败:', error);
    }
  }
  
  // 立即从API获取数据
  console.log('准备调用fetchAlarms函数');
  fetchAlarmList();
  
  // 每10秒自动刷新数据
  console.log('设置定时器，每10秒刷新一次数据');
  setInterval(() => {
    console.log('定时器触发，调用fetchAlarms函数');
    fetchAlarmList();
  }, 10000);
});
</script>

<style scoped>
/* 闪烁动画 */
@keyframes blink {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}

.animate-blink {
  animation: blink 1s infinite;
}
</style>