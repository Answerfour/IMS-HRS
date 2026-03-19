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
      </div>
    </div>
    <div class="flex-1 p-4">
      <!-- 放大状态 -->
      <div v-if="isZoomed && zoomedCameraId" class="w-full h-full">
        <div class="w-full h-full monitor-item">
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
                <p style="color: white; font-size: 12px;">VideoPlayer for: {{ getCameraById(zoomedCameraId).name }}</p>
                <p style="color: white; font-size: 12px;">Stream: {{ getCameraById(zoomedCameraId).stream }}</p>
                <VideoPlayer 
                  :source-url="getCameraById(zoomedCameraId).stream" 
                  :source-type="'video/x-flv'" 
                  :fallback-image="getCameraById(zoomedCameraId).image" 
                  :alt-text="getCameraById(zoomedCameraId).name"
                />
              </div>
            </template>
            <template v-else>
              <img :alt="getCameraById(zoomedCameraId).name" class="w-full h-full object-cover opacity-70" :src="getCameraById(zoomedCameraId).image"/>
            </template>
            <div v-if="getCameraById(zoomedCameraId).detection" class="absolute top-1/4 left-1/3 w-20 h-40 border-2 border-cyan-500/60 box-content">
              <span class="absolute -top-5 left-0 text-[10px] bg-cyan-500/60 text-white px-1 font-mono">
                {{ getCameraById(zoomedCameraId).detection.type.toUpperCase() }} {{ getCameraById(zoomedCameraId).detection.confidence.toFixed(2) }}
              </span>
            </div>
            <div v-if="getCameraById(zoomedCameraId).status === 'alarm'" class="absolute top-1/2 left-1/2 w-32 h-20 border-2 border-red-500/80 animate-pulse">
              <span class="absolute -top-5 left-0 text-[10px] bg-red-600 text-white px-1">INTRUSION DETECTED!</span>
            </div>
            <div class="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent p-2 flex flex-col justify-end">
              <div class="flex items-center justify-between">
                <span class="text-[10px] bg-black/60 px-1.5 py-0.5 rounded border border-cyan-900/60">{{ getCameraById(zoomedCameraId).name }}</span>
                <span v-if="getCameraById(zoomedCameraId).status === 'recording'" class="text-[8px] font-mono text-cyan-400 animate-pulse">REC ●</span>
                <span v-else-if="getCameraById(zoomedCameraId).status === 'alarm'" class="text-[8px] font-mono text-red-500 animate-pulse">ALARM !!</span>
              </div>
            </div>
            <!-- 控制层 -->
            <div class="absolute inset-0 bg-cyan-900/20 backdrop-blur-[1px] flex items-center justify-center gap-3 opacity-0 hover:opacity-100 transition duration-300">
              <button class="p-2 bg-cyan-600 rounded-full shadow-lg hover:bg-cyan-500" @click="zoomOut"><span class="iconify" data-icon="mdi:magnify-minus-outline"></span></button>
              <button class="p-2 bg-cyan-600 rounded-full shadow-lg hover:bg-cyan-500"><span class="iconify" data-icon="mdi:history"></span></button>
            </div>
          </template>
        </div>
      </div>
      
      <!-- 网格状态 -->
      <div v-else class="monitor-grid">
        <div v-for="camera in config.cameras" :key="camera.id" class="monitor-item">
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
                <p style="color: white; font-size: 12px;">VideoPlayer for: {{ camera.name }}</p>
                <p style="color: white; font-size: 12px;">Stream: {{ camera.stream }}</p>
                <VideoPlayer 
                  :source-url="camera.stream" 
                  :source-type="'video/x-flv'" 
                  :fallback-image="camera.image" 
                  :alt-text="camera.name"
                />
              </div>
            </template>
            <template v-else>
              <img :alt="camera.name" class="w-full h-full object-cover opacity-70" :src="camera.image"/>
            </template>
            <div v-if="camera.detection" class="absolute top-1/4 left-1/3 w-20 h-40 border-2 border-cyan-500/60 box-content">
              <span class="absolute -top-5 left-0 text-[10px] bg-cyan-500/60 text-white px-1 font-mono">
                {{ camera.detection.type.toUpperCase() }} {{ camera.detection.confidence.toFixed(2) }}
              </span>
            </div>
            <div v-if="camera.status === 'alarm'" class="absolute top-1/2 left-1/2 w-32 h-20 border-2 border-red-500/80 animate-pulse">
              <span class="absolute -top-5 left-0 text-[10px] bg-red-600 text-white px-1">INTRUSION DETECTED!</span>
            </div>
            <div class="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent p-2 flex flex-col justify-end">
              <div class="flex items-center justify-between">
                <span class="text-[10px] bg-black/60 px-1.5 py-0.5 rounded border border-cyan-900/60">{{ camera.name }}</span>
                <span v-if="camera.status === 'recording'" class="text-[8px] font-mono text-cyan-400 animate-pulse">REC ●</span>
                <span v-else-if="camera.status === 'alarm'" class="text-[8px] font-mono text-red-500 animate-pulse">ALARM !!</span>
              </div>
            </div>
            <!-- 控制层 -->
            <div class="absolute inset-0 bg-cyan-900/20 backdrop-blur-[1px] flex items-center justify-center gap-3 opacity-0 hover:opacity-100 transition duration-300">
              <button class="p-2 bg-cyan-600 rounded-full shadow-lg hover:bg-cyan-500" @click="zoomIn(camera.id)"><span class="iconify" data-icon="mdi:magnify-plus-outline"></span></button>
              <button class="p-2 bg-cyan-600 rounded-full shadow-lg hover:bg-cyan-500"><span class="iconify" data-icon="mdi:history"></span></button>
            </div>
          </template>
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
      gridSize: 4,
      cameras: [
        {
          id: 1,
          name: 'CAM_01 进站大厅 A',
          status: 'recording',
          stream: '/live/cam1.live.flv',
          image: 'https://modao.cc/agent-py/media/generated_images/2026-03-11/32be959368a94e12a96f1f82bde661d5.jpg',
          detection: {
            type: 'person',
            confidence: 0.98
          }
        },
        {
          id: 2,
          name: 'CAM_02 北候车厅 2F',
          status: 'recording',
          stream: '/live/cam2.live.flv',
          image: 'https://modao.cc/agent-py/media/generated_images/2026-03-11/007de72671174ba08a50a3e95d913e0a.jpg',
          detection: {
            type: 'person',
            confidence: 0.95
          }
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
        },
        {
          id: 5,
          name: 'CAM_05 地铁换乘通道 B1',
          status: 'normal',
          image: 'https://modao.cc/agent-py/media/generated_images/2026-03-11/a28bdb08a9884c8b83311e701293d84e.jpg'
        },
        {
          id: 6,
          name: 'CAM_06 商务候车厅',
          status: 'normal',
          image: 'https://modao.cc/agent-py/media/generated_images/2026-03-11/7d8dc3106c474e33879649227a4d9a25.jpg'
        },
        {
          id: 7,
          name: 'CAM_07 餐饮区明厨亮灶',
          status: 'normal',
          image: 'https://modao.cc/agent-py/media/generated_images/2026-03-11/d160d15568a44b999041d56c668fa871.jpg'
        },
        {
          id: 8,
          name: 'CAM_08',
          status: 'offline',
          error: 'ERROR_CODE_404'
        },
        {
          id: 9,
          name: 'CAM_09 售票处东厅',
          status: 'normal',
          image: 'https://modao.cc/agent-py/media/generated_images/2026-03-11/0ec445e031ff489b859e440782f50047.jpg'
        }
      ]
    })
  }
});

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
  return props.config.cameras.find(camera => camera.id === id) || {};
}
</script>

<style scoped>
</style>