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
              <img :alt="alarm.message" class="object-cover w-full h-full" :src="alarm.image_Path"/>
            </div>
            <div class="flex-1">
              <p class="text-[11px] font-bold text-red-400">
                {{ alarm.message }}
              </p>
              <p class="text-[10px] text-slate-400 mt-1">设备: {{ alarm.camera_name }}</p>
              <p class="text-[10px] text-slate-400 mt-1">检测目标数: {{ alarm.detections }}</p>
              <p class="text-[10px] text-slate-500 font-mono mt-0.5">{{ formatTime(alarm.timestamp) }}</p>
            </div>
          </div>
          <div class="mt-2 flex justify-end gap-2">
            <button class="btn">即刻处置</button>
            <button class="btn btn-primary" @click="playVideo(alarm.video_Path)">查看录像</button>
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
        image_Path: "https://modao.cc/agent-py/media/generated_images/2026-03-11/2f416808301a443f8b9e3aea67b97868.jpg",
        video_Path: "http://192.168.137.189:8000/alarms/video/cam0/alarm_20260316_151318.mp4",
        detections: 2,
        duration: 2.389173746109009,
        message: "摄像头 Camera 1 检测到入侵，目标数: 2"
      },
      {
        camera_id: 1,
        camera_name: "Camera 1",
        timestamp: "2026-03-16T14:45:32.123456",
        image_Path: "https://modao.cc/agent-py/media/generated_images/2026-03-11/007de72671174ba08a50a3e95d913e0a.jpg",
        video_Path: "http://192.168.137.189:8000/alarms/video/cam0/alarm_20260316_144532.mp4",
        detections: 1,
        duration: 1.876543219876543,
        message: "摄像头 Camera 1 检测到可疑行为，目标数: 1"
      },
      {
        camera_id: 2,
        camera_name: "Camera 2",
        timestamp: "2026-03-16T13:22:45.678901",
        image_Path: "https://modao.cc/agent-py/media/generated_images/2026-03-11/b869bc5d045c4b1198492e07670dd51a.jpg",
        video_Path: "http://192.168.137.189:8000/alarms/video/cam1/alarm_20260316_132245.mp4",
        detections: 3,
        duration: 3.141592653589793,
        message: "摄像头 Camera 2 检测到多人聚集，目标数: 3"
      },
      {
        camera_id: 3,
        camera_name: "Camera 3",
        timestamp: "2026-03-16T12:15:30.123456",
        image_Path: "https://modao.cc/agent-py/media/generated_images/2026-03-11/d29de83f31844cbe8db66a5d835251a1.jpg",
        video_Path: "http://192.168.137.189:8000/alarms/video/cam2/alarm_20260316_121530.mp4",
        detections: 1,
        duration: 1.987654321098765,
        message: "摄像头 Camera 3 检测到物品遗留，目标数: 1"
      },
      {
        camera_id: 1,
        camera_name: "Camera 1",
        timestamp: "2026-03-16T11:08:15.678901",
        image_Path: "https://modao.cc/agent-py/media/generated_images/2026-03-11/a28bdb08a9884c8b83311e701293d84e.jpg",
        video_Path: "http://192.168.137.189:8000/alarms/video/cam0/alarm_20260316_110815.mp4",
        detections: 2,
        duration: 2.765432109876543,
        message: "摄像头 Camera 1 检测到异常移动，目标数: 2"
      },
      {
        camera_id: 2,
        camera_name: "Camera 2",
        timestamp: "2026-03-16T10:30:45.123456",
        image_Path: "https://modao.cc/agent-py/media/generated_images/2026-03-11/7d8dc3106c474e33879649227a4d9a25.jpg",
        video_Path: "http://192.168.137.189:8000/alarms/video/cam1/alarm_20260316_103045.mp4",
        detections: 1,
        duration: 1.543210987654321,
        message: "摄像头 Camera 2 检测到人员徘徊，目标数: 1"
      },
      {
        camera_id: 3,
        camera_name: "Camera 3",
        timestamp: "2026-03-16T09:20:15.678901",
        image_Path: "https://modao.cc/agent-py/media/generated_images/2026-03-11/d160d15568a44b999041d56c668fa871.jpg",
        video_Path: "http://192.168.137.189:8000/alarms/video/cam2/alarm_20260316_092015.mp4",
        detections: 4,
        duration: 4.321098765432109,
        message: "摄像头 Camera 3 检测到人群拥挤，目标数: 4"
      },
      {
        camera_id: 1,
        camera_name: "Camera 1",
        timestamp: "2026-03-16T08:15:30.123456",
        image_Path: "https://modao.cc/agent-py/media/generated_images/2026-03-11/0ec445e031ff489b859e440782f50047.jpg",
        video_Path: "http://192.168.137.189:8000/alarms/video/cam0/alarm_20260316_081530.mp4",
        detections: 1,
        duration: 1.234567890123456,
        message: "摄像头 Camera 1 检测到可疑包裹，目标数: 1"
      },
      {
        camera_id: 2,
        camera_name: "Camera 2",
        timestamp: "2026-03-16T07:45:15.678901",
        image_Path: "https://modao.cc/agent-py/media/generated_images/2026-03-11/32be959368a94e12a96f1f82bde661d5.jpg",
        video_Path: "http://192.168.137.189:8000/alarms/video/cam1/alarm_20260316_074515.mp4",
        detections: 2,
        duration: 2.654321098765432,
        message: "摄像头 Camera 2 检测到未授权进入，目标数: 2"
      },
      {
        camera_id: 3,
        camera_name: "Camera 3",
        timestamp: "2026-03-16T06:30:45.123456",
        image_Path: "https://modao.cc/agent-py/media/generated_images/2026-03-11/007de72671174ba08a50a3e95d913e0a.jpg",
        video_Path: "http://192.168.137.189:8000/alarms/video/cam2/alarm_20260316_063045.mp4",
        detections: 1,
        duration: 1.876543210987654,
        message: "摄像头 Camera 3 检测到异常行为，目标数: 1"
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
      image_Path: "https://modao.cc/agent-py/media/generated_images/2026-03-11/2f416808301a443f8b9e3aea67b97868.jpg",
      video_Path: "http://192.168.137.189:8000/alarms/video/cam0/alarm_20260316_151318.mp4",
      detections: 2,
      duration: 2.389173746109009,
      message: "摄像头 Camera 1 检测到入侵，目标数: 2"
    },
    {
      camera_id: 1,
      camera_name: "Camera 1",
      timestamp: "2026-03-16T14:45:32.123456",
      image_Path: "https://modao.cc/agent-py/media/generated_images/2026-03-11/007de72671174ba08a50a3e95d913e0a.jpg",
      video_Path: "http://192.168.137.189:8000/alarms/video/cam0/alarm_20260316_144532.mp4",
      detections: 1,
      duration: 1.876543219876543,
      message: "摄像头 Camera 1 检测到可疑行为，目标数: 1"
    },
    {
      camera_id: 2,
      camera_name: "Camera 2",
      timestamp: "2026-03-16T13:22:45.678901",
      image_Path: "https://modao.cc/agent-py/media/generated_images/2026-03-11/b869bc5d045c4b1198492e07670dd51a.jpg",
      video_Path: "http://192.168.137.189:8000/alarms/video/cam1/alarm_20260316_132245.mp4",
      detections: 3,
      duration: 3.141592653589793,
      message: "摄像头 Camera 2 检测到多人聚集，目标数: 3"
    },
    {
      camera_id: 3,
      camera_name: "Camera 3",
      timestamp: "2026-03-16T12:15:30.123456",
      image_Path: "https://modao.cc/agent-py/media/generated_images/2026-03-11/d29de83f31844cbe8db66a5d835251a1.jpg",
      video_Path: "http://192.168.137.189:8000/alarms/video/cam2/alarm_20260316_121530.mp4",
      detections: 1,
      duration: 1.987654321098765,
      message: "摄像头 Camera 3 检测到物品遗留，目标数: 1"
    },
    {
      camera_id: 1,
      camera_name: "Camera 1",
      timestamp: "2026-03-16T11:08:15.678901",
      image_Path: "https://modao.cc/agent-py/media/generated_images/2026-03-11/a28bdb08a9884c8b83311e701293d84e.jpg",
      video_Path: "http://192.168.137.189:8000/alarms/video/cam0/alarm_20260316_110815.mp4",
      detections: 2,
      duration: 2.765432109876543,
      message: "摄像头 Camera 1 检测到异常移动，目标数: 2"
    },
    {
      camera_id: 2,
      camera_name: "Camera 2",
      timestamp: "2026-03-16T10:30:45.123456",
      image_Path: "https://modao.cc/agent-py/media/generated_images/2026-03-11/7d8dc3106c474e33879649227a4d9a25.jpg",
      video_Path: "http://192.168.137.189:8000/alarms/video/cam1/alarm_20260316_103045.mp4",
      detections: 1,
      duration: 1.543210987654321,
      message: "摄像头 Camera 2 检测到人员徘徊，目标数: 1"
    },
    {
      camera_id: 3,
      camera_name: "Camera 3",
      timestamp: "2026-03-16T09:20:15.678901",
      image_Path: "https://modao.cc/agent-py/media/generated_images/2026-03-11/d160d15568a44b999041d56c668fa871.jpg",
      video_Path: "http://192.168.137.189:8000/alarms/video/cam2/alarm_20260316_092015.mp4",
      detections: 4,
      duration: 4.321098765432109,
      message: "摄像头 Camera 3 检测到人群拥挤，目标数: 4"
    },
    {
      camera_id: 1,
      camera_name: "Camera 1",
      timestamp: "2026-03-16T08:15:30.123456",
      image_Path: "https://modao.cc/agent-py/media/generated_images/2026-03-11/0ec445e031ff489b859e440782f50047.jpg",
      video_Path: "http://192.168.137.189:8000/alarms/video/cam0/alarm_20260316_081530.mp4",
      detections: 1,
      duration: 1.234567890123456,
      message: "摄像头 Camera 1 检测到可疑包裹，目标数: 1"
    },
    {
      camera_id: 2,
      camera_name: "Camera 2",
      timestamp: "2026-03-16T07:45:15.678901",
      image_Path: "https://modao.cc/agent-py/media/generated_images/2026-03-11/32be959368a94e12a96f1f82bde661d5.jpg",
      video_Path: "http://192.168.137.189:8000/alarms/video/cam1/alarm_20260316_074515.mp4",
      detections: 2,
      duration: 2.654321098765432,
      message: "摄像头 Camera 2 检测到未授权进入，目标数: 2"
    },
    {
      camera_id: 3,
      camera_name: "Camera 3",
      timestamp: "2026-03-16T06:30:45.123456",
      image_Path: "https://modao.cc/agent-py/media/generated_images/2026-03-11/007de72671174ba08a50a3e95d913e0a.jpg",
      video_Path: "http://192.168.137.189:8000/alarms/video/cam2/alarm_20260316_063045.mp4",
      detections: 1,
      duration: 1.876543210987654,
      message: "摄像头 Camera 3 检测到异常行为，目标数: 1"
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