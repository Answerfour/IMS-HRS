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
      <!-- 加载状态 -->
      <div v-if="isLoading" class="flex items-center justify-center h-40">
        <div class="w-8 h-8 border-4 border-red-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
      
      <!-- 错误提示 -->
      <div v-else-if="hasError" class="flex items-center justify-center h-40">
        <div class="text-center">
          <span class="iconify text-3xl text-red-500 mb-2" data-icon="material-symbols:error-outline"></span>
          <p class="text-sm text-white">加载告警信息失败</p>
          <button @click="fetchAlarms" class="mt-2 text-xs text-cyan-400 hover:text-cyan-300">重试</button>
        </div>
      </div>
      
      <!-- 告警列表 -->
      <div v-else>
        <div v-for="alarm in alarms" :key="alarm.timestamp" class="alarm-item">
          <div class="absolute top-0 right-0 p-1 bg-red-600">
            <span class="text-[8px] font-bold text-white uppercase tracking-tighter">
              严重告警
            </span>
          </div>
          <div class="flex items-start gap-3">
            <div class="w-10 h-10 bg-slate-800 rounded flex flex-none overflow-hidden">
              <img :alt="getAlarmMessage(alarm)" class="object-cover w-full h-full" :src="getImageUrl(alarm.image_path)"/>
            </div>
            <div class="flex-1">
              <p class="text-[11px] font-bold text-red-400">
                {{ getAlarmMessage(alarm) }}
              </p>
              <p class="text-[10px] text-slate-400 mt-1">设备: {{ alarm.camera_name }}</p>
              <p class="text-[10px] text-slate-400 mt-1">检测目标数: {{ alarm.target_count }}</p>
              <p class="text-[10px] text-slate-400 mt-1">持续时间: {{ alarm.duration.toFixed(2) }}秒</p>
              <p class="text-[10px] text-slate-500 font-mono mt-0.5">{{ formatTime(alarm.timestamp) }}</p>
            </div>
          </div>
          <div class="mt-2 flex justify-end gap-2">
            <button class="btn">即刻处置</button>
            <button class="btn btn-primary" @click="playVideo(getVideoUrl(alarm.video_path))">查看录像</button>
          </div>
        </div>
        
        <!-- 无告警提示 -->
        <div v-if="alarms.length === 0" class="flex items-center justify-center h-40">
          <p class="text-sm text-slate-500">暂无告警信息</p>
        </div>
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

const alarms = ref([]);
const isLoading = ref(true);
const hasError = ref(false);

// 从API获取告警信息
async function fetchAlarms() {
  isLoading.value = true;
  hasError.value = false;
  
  try {
    console.log('开始获取告警信息...');
    // 修改为获取最近10条报警信息
    const response = await fetch('http://192.168.137.189:8000/alarms?limit=10');
    
    console.log('API响应状态:', response.status);
    
    if (!response.ok) {
      throw new Error(`网络响应错误: ${response.status}`);
    }
    
    const data = await response.json();
    console.log('API返回数据:', data);
    
    // 假设API返回的是包含多个告警对象的数组
    alarms.value = Array.isArray(data) ? data : [data];
    console.log('处理后的数据:', alarms.value);
  } catch (error) {
    console.error('获取告警信息失败:', error);
    hasError.value = true;
    
    // 使用模拟数据作为备用，增加到10条
    console.log('使用模拟数据作为备用');
    alarms.value = [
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
      },
      {
        camera_id: 3,
        camera_name: "Camera 3",
        timestamp: "2026-03-16T12:15:30.123456",
        image_path: "alarm_records/cam2/alarm_20260316_121530.jpg",
        video_path: "alarm_records/cam2/alarm_20260316_121530.mp4",
        target_count: 1,
        boxes: [[120, 220, 320, 420]],
        duration: 1.987654321098765
      },
      {
        camera_id: 1,
        camera_name: "Camera 1",
        timestamp: "2026-03-16T11:08:15.678901",
        image_path: "alarm_records/cam0/alarm_20260316_110815.jpg",
        video_path: "alarm_records/cam0/alarm_20260316_110815.mp4",
        target_count: 2,
        boxes: [[90, 190, 290, 390], [160, 260, 360, 460]],
        duration: 2.765432109876543
      },
      {
        camera_id: 2,
        camera_name: "Camera 2",
        timestamp: "2026-03-16T10:30:45.123456",
        image_path: "alarm_records/cam1/alarm_20260316_103045.jpg",
        video_path: "alarm_records/cam1/alarm_20260316_103045.mp4",
        target_count: 1,
        boxes: [[110, 210, 310, 410]],
        duration: 1.543210987654321
      },
      {
        camera_id: 3,
        camera_name: "Camera 3",
        timestamp: "2026-03-16T09:20:15.678901",
        image_path: "alarm_records/cam2/alarm_20260316_092015.jpg",
        video_path: "alarm_records/cam2/alarm_20260316_092015.mp4",
        target_count: 4,
        boxes: [[80, 180, 280, 380], [130, 230, 330, 430], [180, 280, 380, 480], [230, 330, 430, 530]],
        duration: 4.321098765432109
      },
      {
        camera_id: 1,
        camera_name: "Camera 1",
        timestamp: "2026-03-16T08:15:30.123456",
        image_path: "alarm_records/cam0/alarm_20260316_081530.jpg",
        video_path: "alarm_records/cam0/alarm_20260316_081530.mp4",
        target_count: 1,
        boxes: [[140, 240, 340, 440]],
        duration: 1.234567890123456
      },
      {
        camera_id: 2,
        camera_name: "Camera 2",
        timestamp: "2026-03-16T07:45:15.678901",
        image_path: "alarm_records/cam1/alarm_20260316_074515.jpg",
        video_path: "alarm_records/cam1/alarm_20260316_074515.mp4",
        target_count: 2,
        boxes: [[105, 205, 305, 405], [155, 255, 355, 455]],
        duration: 2.654321098765432
      },
      {
        camera_id: 3,
        camera_name: "Camera 3",
        timestamp: "2026-03-16T06:30:45.123456",
        image_path: "alarm_records/cam2/alarm_20260316_063045.jpg",
        video_path: "alarm_records/cam2/alarm_20260316_063045.mp4",
        target_count: 1,
        boxes: [[125, 225, 325, 425]],
        duration: 1.876543210987654
      }
    ];
  } finally {
    isLoading.value = false;
  }
}

// 格式化时间戳
function formatTime(timestamp) {
  const date = new Date(timestamp);
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
}

// 生成完整的图片URL
function getImageUrl(imagePath) {
  if (!imagePath) {
    return 'https://modao.cc/agent/placeholder.svg';
  }
  // 检查是否已经是完整URL
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }
  // 生成完整URL
  return `http://192.168.137.189:8000/${imagePath}`;
}

// 生成完整的视频URL
function getVideoUrl(videoPath) {
  if (!videoPath) {
    return '#';
  }
  // 检查是否已经是完整URL
  if (videoPath.startsWith('http://') || videoPath.startsWith('https://')) {
    return videoPath;
  }
  // 生成完整URL
  return `http://192.168.137.189:8000/${videoPath}`;
}

// 生成告警消息
function getAlarmMessage(alarm) {
  if (alarm.message) {
    return alarm.message;
  }
  // 根据API返回的数据生成消息
  return `摄像头 ${alarm.camera_name} 检测到异常，目标数: ${alarm.target_count}`;
}

// 播放视频
function playVideo(videoPath) {
  // 打开视频播放窗口
  window.open(videoPath, '_blank');
}

// 组件挂载时获取数据
onMounted(() => {
  console.log('AlarmList组件挂载');
  
  // 立即设置模拟数据，包含10条报警信息
  console.log('设置模拟数据');
  alarms.value = [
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
    },
    {
      camera_id: 3,
      camera_name: "Camera 3",
      timestamp: "2026-03-16T12:15:30.123456",
      image_path: "alarm_records/cam2/alarm_20260316_121530.jpg",
      video_path: "alarm_records/cam2/alarm_20260316_121530.mp4",
      target_count: 1,
      boxes: [[120, 220, 320, 420]],
      duration: 1.987654321098765
    },
    {
      camera_id: 1,
      camera_name: "Camera 1",
      timestamp: "2026-03-16T11:08:15.678901",
      image_path: "alarm_records/cam0/alarm_20260316_110815.jpg",
      video_path: "alarm_records/cam0/alarm_20260316_110815.mp4",
      target_count: 2,
      boxes: [[90, 190, 290, 390], [160, 260, 360, 460]],
      duration: 2.765432109876543
    },
    {
      camera_id: 2,
      camera_name: "Camera 2",
      timestamp: "2026-03-16T10:30:45.123456",
      image_path: "alarm_records/cam1/alarm_20260316_103045.jpg",
      video_path: "alarm_records/cam1/alarm_20260316_103045.mp4",
      target_count: 1,
      boxes: [[110, 210, 310, 410]],
      duration: 1.543210987654321
    },
    {
      camera_id: 3,
      camera_name: "Camera 3",
      timestamp: "2026-03-16T09:20:15.678901",
      image_path: "alarm_records/cam2/alarm_20260316_092015.jpg",
      video_path: "alarm_records/cam2/alarm_20260316_092015.mp4",
      target_count: 4,
      boxes: [[80, 180, 280, 380], [130, 230, 330, 430], [180, 280, 380, 480], [230, 330, 430, 530]],
      duration: 4.321098765432109
    },
    {
      camera_id: 1,
      camera_name: "Camera 1",
      timestamp: "2026-03-16T08:15:30.123456",
      image_path: "alarm_records/cam0/alarm_20260316_081530.jpg",
      video_path: "alarm_records/cam0/alarm_20260316_081530.mp4",
      target_count: 1,
      boxes: [[140, 240, 340, 440]],
      duration: 1.234567890123456
    },
    {
      camera_id: 2,
      camera_name: "Camera 2",
      timestamp: "2026-03-16T07:45:15.678901",
      image_path: "alarm_records/cam1/alarm_20260316_074515.jpg",
      video_path: "alarm_records/cam1/alarm_20260316_074515.mp4",
      target_count: 2,
      boxes: [[105, 205, 305, 405], [155, 255, 355, 455]],
      duration: 2.654321098765432
    },
    {
      camera_id: 3,
      camera_name: "Camera 3",
      timestamp: "2026-03-16T06:30:45.123456",
      image_path: "alarm_records/cam2/alarm_20260316_063045.jpg",
      video_path: "alarm_records/cam2/alarm_20260316_063045.mp4",
      target_count: 1,
      boxes: [[125, 225, 325, 425]],
      duration: 1.876543210987654
    }
  ];
  
  // 立即设置加载状态为false
  console.log('设置加载状态为false');
  isLoading.value = false;
  hasError.value = false;
  
  console.log('模拟数据设置完成:', alarms.value);
  
  // 延迟尝试从API获取数据，避免影响模拟数据的显示
  setTimeout(() => {
    console.log('尝试从API获取数据');
    fetchAlarms();
  }, 1000);
  
  // 每30秒自动刷新一次
  setInterval(fetchAlarms, 30000);
});
</script>

<style scoped>
</style>