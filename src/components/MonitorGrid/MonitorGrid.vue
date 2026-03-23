<template>
  <div class="glass-card flex flex-col h-full overflow-hidden">
    <div class="bg-slate-900/60 p-4 border-b border-cyan-500/30 flex items-center justify-between">
      <div class="flex items-center gap-3">
        <span class="iconify text-cyan-400" data-icon="material-symbols:videocam-rounded"></span>
        <h2 class="text-sm font-bold tracking-tight">{{ config.title }}</h2>
      </div>
      <div class="flex items-center gap-4">
        <span class="text-[10px] px-2 py-0.5 bg-cyan-500/20 text-cyan-400 rounded-full border border-cyan-500/30">{{ config.encoding }}</span>
        <div class="flex gap-1">
          <button class="w-6 h-6 rounded bg-cyan-900/40 border border-cyan-500/30 hover:bg-cyan-600 flex items-center justify-center text-xs">4</button>
          <button class="w-6 h-6 rounded bg-cyan-600 border border-cyan-400 flex items-center justify-center text-xs">9</button>
          <button class="w-6 h-6 rounded bg-cyan-900/40 border border-cyan-500/30 hover:bg-cyan-600 flex items-center justify-center text-xs">16</button>
        </div>
        <span v-if="loading" class="text-[10px] text-cyan-400 animate-pulse">加载中...</span>
      </div>
    </div>
    <div class="flex-1 p-4">
      <!-- 放大状态 -->
      <div v-if="isZoomed && zoomedCameraId" class="w-full h-full flex items-center justify-center bg-black">
        <div class="w-full max-w-full aspect-video monitor-item" @dblclick="zoomOut">
          <template v-if="getCameraById(zoomedCameraId).status === 'offline'">
            <div class="flex flex-col items-center justify-center h-full">
              <span class="iconify text-3xl text-slate-700" data-icon="material-symbols:video-camera-back-rounded"></span>
              <span class="text-[10px] text-slate-600 mt-2 italic font-mono uppercase tracking-widest leading-none">Signal Lost_{{ zoomedCameraId.toString().padStart(2, '0') }}</span>
              <span class="text-[8px] text-red-500 font-bold mt-1">{{ getCameraById(zoomedCameraId).error }}</span>
            </div>
          </template>
          <template v-else>
            <template v-if="getCameraById(zoomedCameraId).stream">
              <div style="width: 100%; height: 100%;">
                <VideoPlayer 
                  :source-url="getCameraById(zoomedCameraId).stream" 
                  :source-type="'video/x-flv'" 
                  :fallback-image="getCameraById(zoomedCameraId).image" 
                  :alt-text="getCameraById(zoomedCameraId).name"
                />
              </div>
            </template>
            <template v-else>
              <img :alt="getCameraById(zoomedCameraId).name" class="max-w-full max-h-full object-contain opacity-70" :src="getCameraById(zoomedCameraId).image"/>
            </template>
            <div class="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent p-2 flex flex-col justify-end">
              <div class="flex flex-col gap-1">
                <div class="flex items-center justify-between">
                  <span class="text-[10px] bg-black/60 px-1.5 py-0.5 rounded border border-cyan-900/60">{{ getCameraById(zoomedCameraId).name }}</span>
                  <span v-if="getCameraById(zoomedCameraId).status === 'recording'" class="text-[8px] font-mono text-cyan-400 animate-pulse">REC ●</span>
                  <span v-else-if="getCameraById(zoomedCameraId).status === 'alarm'" class="text-[8px] font-mono text-red-500 animate-pulse">ALARM !!</span>
                  <span v-else-if="getCameraById(zoomedCameraId).status === 'normal'" class="text-[8px] font-mono text-green-400">ONLINE</span>
                  <span v-else-if="getCameraById(zoomedCameraId).status === 'offline'" class="text-[8px] font-mono text-red-500">OFFLINE</span>
                </div>
                <div class="flex items-center justify-between">
                  <span class="text-[9px] bg-black/60 px-1.5 py-0.5 rounded border border-cyan-900/60">ID: {{ getCameraById(zoomedCameraId).id }}</span>
                </div>
              </div>
            </div>

          </template>
        </div>
      </div>
      
      <!-- 网格状态 -->
      <div v-else class="monitor-grid">
        <div v-for="camera in cameras" :key="camera.id" class="monitor-item" @dblclick="zoomIn(camera.id)">
          <template v-if="camera.status === 'offline'">
            <div class="flex flex-col items-center justify-center h-full">
              <span class="iconify text-3xl text-slate-700" data-icon="material-symbols:video-camera-back-rounded"></span>
              <span class="text-[10px] text-slate-600 mt-2 italic font-mono uppercase tracking-widest leading-none">Signal Lost_{{ camera.id.toString().padStart(2, '0') }}</span>
              <span class="text-[8px] text-red-500 font-bold mt-1">{{ camera.error }}</span>
            </div>
          </template>
          <template v-else>
            <template v-if="camera.stream">
              <div style="width: 100%; height: 100%;">
                <VideoPlayer 
                  :source-url="camera.stream" 
                  :source-type="'video/x-flv'" 
                  :fallback-image="camera.image" 
                  :alt-text="camera.name"
                />
              </div>
            </template>
            <template v-else>
              <img :alt="camera.name" class="max-w-full max-h-full object-contain opacity-70" :src="camera.image"/>
            </template>
            <div class="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent p-2 flex flex-col justify-end">
              <div class="flex flex-col gap-1">
                <div class="flex items-center justify-between">
                  <span class="text-[10px] bg-black/60 px-1.5 py-0.5 rounded border border-cyan-900/60">{{ camera.name }}</span>
                  <span v-if="camera.status === 'recording'" class="text-[8px] font-mono text-cyan-400 animate-pulse">REC ●</span>
                  <span v-else-if="camera.status === 'alarm'" class="text-[8px] font-mono text-red-500 animate-pulse">ALARM !!</span>
                  <span v-else-if="camera.status === 'normal'" class="text-[8px] font-mono text-green-400">ONLINE</span>
                  <span v-else-if="camera.status === 'offline'" class="text-[8px] font-mono text-red-500">OFFLINE</span>
                </div>
                <div class="flex items-center justify-between">
                  <span class="text-[9px] bg-black/60 px-1.5 py-0.5 rounded border border-cyan-900/60">ID: {{ camera.id }}</span>
                </div>
              </div>
            </div>

          </template>
        </div>
        
        <!-- 加载中提示 -->
        <div v-if="loading && cameras.length === 0" class="flex items-center justify-center h-full">
          <p class="text-sm text-cyan-400 animate-pulse">正在加载摄像头信息...</p>
        </div>
        
        <!-- 错误提示 -->
        <div v-if="error && cameras.length === 0" class="flex items-center justify-center h-full">
          <p class="text-sm text-red-400">{{ error }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import VideoPlayer from './VideoPlayer.vue';

console.log('MonitorGrid component script loaded');
console.log('VideoPlayer imported:', typeof VideoPlayer !== 'undefined');

const props = defineProps({
  config: {
    type: Object,
    default: () => ({
      title: '全站实时视频监控网格 (2×2)',
      encoding: 'H.265+ 编码',
      gridSize: 4
    })
  }
});

// 摄像头数据状态
const cameras = ref([]);
const loading = ref(false);
const error = ref('');

const isZoomed = ref(false);
const zoomedCameraId = ref(null);

// 放大摄像头
function zoomIn(cameraId) {
  isZoomed.value = true;
  zoomedCameraId.value = cameraId;
  console.log('放大摄像头:', cameraId);
}

// 缩小摄像头
function zoomOut() {
  isZoomed.value = false;
  zoomedCameraId.value = null;
  console.log('缩小摄像头');
}

// 根据ID获取摄像头对象
function getCameraById(id) {
  return cameras.value.find(camera => camera.id === id) || {};
}

// 从API获取摄像头信息
async function fetchCameras() {
  console.log('fetchCameras函数被调用');
  loading.value = true;
  error.value = '';
  
  try {
    console.log('开始获取摄像头信息...');
    console.log('API地址:', 'http://192.168.137.5:8896/api/camera/live/list');
    
    // 调用API（使用相对路径，通过Vite代理转发）
    const response = await fetch('/api/camera/live/list');
    
    console.log('API响应状态:', response.status);
    
    if (!response.ok) {
      throw new Error(`网络响应错误: ${response.status}`);
    }
    
    const data = await response.json();
    console.log('API返回数据:', data);
    
    // 解析API返回的数据
    if (data.code === 200 && Array.isArray(data.data)) {
      console.log('API数据格式正确，摄像头数量:', data.data.length);
      
      // 转换数据格式，提取需要的字段
      const convertedCameras = data.data.map(camera => {
        // 构建摄像头对象，保留原有配置中的stream和image信息
        const existingCamera = props.config.cameras?.find(c => c.id === camera.cameraId) || {};
        
        return {
          id: camera.cameraId,
          name: camera.cameraName,
          status: camera.status,
          stream: existingCamera.stream || '',
          image: existingCamera.image || 'https://modao.cc/agent/placeholder.svg',
          error: existingCamera.error || ''
        };
      });
      
      console.log('转换后的数据:', convertedCameras);
      cameras.value = convertedCameras.slice(0, 4); // 只显示前4个摄像头
      console.log('API数据获取完成，显示摄像头数量:', cameras.value.length);
    } else {
      console.error('API返回数据格式错误:', data);
      error.value = '数据格式错误';
      // 使用默认摄像头数据作为 fallback
      useDefaultCameras();
    }
  } catch (errorObj) {
    console.error('获取摄像头信息失败:', errorObj);
    error.value = `获取数据失败: ${errorObj.message}`;
    // 使用默认摄像头数据作为 fallback
    useDefaultCameras();
  } finally {
    loading.value = false;
  }
}

// 使用默认摄像头数据作为 fallback
function useDefaultCameras() {
  console.log('使用默认摄像头数据');
  cameras.value = [
    {
      id: 1,
      name: 'CAM_01 进站大厅 A',
      status: 'recording',
      stream: '/live/cam1.live.flv',
      image: 'https://modao.cc/agent-py/media/generated_images/2026-03-11/32be959368a94e12a96f1f82bde661d5.jpg',
    },
    {
      id: 2,
      name: 'CAM_02 北候车厅 2F',
      status: 'recording',
      stream: '/live/cam2.live.flv',
      image: 'https://modao.cc/agent-py/media/generated_images/2026-03-11/007de72671174ba08a50a3e95d913e0a.jpg',
    },
    {
      id: 3,
      name: 'CAM_03 3号月台-地磁端',
      status: 'normal',
      image: 'https://modao.cc/agent-py/media/generated_images/2026-03-11/b869bc5d045c4b1198492e07670dd51a.jpg'
    },
    {
      id: 4,
      name: 'CAM_04 4号月台-进站向',
      status: 'normal',
      image: 'https://modao.cc/agent-py/media/generated_images/2026-03-11/d29de83f31844cbe8db66a5d835251a1.jpg'
    }
  ];
}

// 组件挂载时获取数据
onMounted(() => {
  console.log('MonitorGrid组件挂载');
  
  // 立即从API获取数据
  console.log('准备调用fetchCameras函数');
  fetchCameras();
  
  // 每15秒自动刷新数据
  console.log('设置定时器，每15秒刷新一次数据');
  setInterval(() => {
    console.log('定时器触发，调用fetchCameras函数');
    fetchCameras();
  }, 15000);
});
</script>

<style scoped>
</style>