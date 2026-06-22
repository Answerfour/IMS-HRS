<template>
  <!-- ==================== 主容器：毛玻璃卡片 ==================== -->
  <div class="glass-card flex flex-col h-full overflow-hidden">

    <!-- ==================== 顶部标题栏 ==================== -->
    <div class="bg-slate-900/60 p-4 border-b border-cyan-500/30 flex items-center justify-between ">

      <!-- 左侧：标题区域 -->
      <div class="flex items-center gap-3">
        <Icon icon="material-symbols:videocam-rounded" class="text-cyan-400" />
        <h2 class="text-sm font-bold tracking-tight">{{ config.title }}</h2>
      </div>

      <!-- 右侧：控制区域 -->
      <div class="flex items-center gap-4">
        <!-- 编码格式标签 -->
        <span class="text-[10px] px-2 py-0.5 bg-cyan-500/20 text-cyan-400 rounded-full border border-cyan-500/30">{{ config.encoding }}</span>

        <!-- 网格切换按钮组（4/9/16宫格） -->
        <div class="flex gap-1">
          <button class="w-6 h-6 rounded bg-cyan-900/40 border border-cyan-500/30 hover:bg-cyan-600 flex items-center justify-center text-xs">4</button>
          <button class="w-6 h-6 rounded bg-cyan-600 border border-cyan-400 flex items-center justify-center text-xs">9</button>
          <button class="w-6 h-6 rounded bg-cyan-900/40 border border-cyan-500/30 hover:bg-cyan-600 flex items-center justify-center text-xs">16</button>
        </div>

        <!-- 绘制识别框按钮（仅放大状态下显示） -->
        <button v-if="isZoomed" class="text-[10px] px-3 py-1 rounded bg-green-600 hover:bg-green-500 text-white border border-green-400 flex items-center gap-1" @click="startDrawing">
          <Icon icon="material-symbols:edit-outline" />绘制识别框
        </button>
        <button v-if="isDrawing" class="text-[10px] px-2 py-0.5 rounded bg-red-600 text-white border border-red-400" @click.stop="resetDrawing">取消</button>

        <!-- 加载状态指示器 -->
        <span v-if="loading" class="text-[10px] text-cyan-400 animate-pulse">加载中...</span>
      </div>
    </div>

    <!-- ==================== 主内容区域 ==================== -->
    <div class="flex-1 p-4">

      <!-- ==================== 模式1：放大状态（单摄像头全屏） ==================== -->
      <div v-if="isZoomed && zoomedCameraId" class="w-full h-full flex flex-col items-center justify-center bg-black overflow-auto">


        <!-- 单个摄像头容器 -->
        <div ref="videoContainer" class="monitor-item relative" @dblclick="zoomOut" @click="handleVideoClick" :class="{ 'cursor-crosshair': isDrawing }" :style="{
            width: `${getCameraById(zoomedCameraId).width || 1280}px`,
            height: `${getCameraById(zoomedCameraId).height || 720}px`,
            maxWidth: '100%',
            maxHeight: '100%'
          }"
        >

          <!-- ==================== 离线状态占位 ==================== -->
          <template v-if="getCameraById(zoomedCameraId).status === 'offline'">
            <div class="flex flex-col items-center justify-center h-full">
              <Icon icon="material-symbols:video-camera-back-rounded" class="text-3xl text-slate-700" />
              <span class="text-[10px] text-slate-600 mt-2 italic font-mono uppercase tracking-widest leading-none">Signal Lost_{{ zoomedCameraId.toString().padStart(2, '0') }}</span>
              <span class="text-[8px] text-red-500 font-bold mt-1">{{ getCameraById(zoomedCameraId).error }}</span>
            </div>
          </template>

          <!-- ==================== 在线状态 ==================== -->
          <template v-else>
            <div class="w-full h-full flex items-center justify-center relative">

              <!-- ==================== 视频/图片容器 ==================== -->
              <div ref="videoContent" class="relative">

                <!-- 有视频流：根据协议类型选择播放器 -->
                <template v-if="getCameraById(zoomedCameraId).stream">

                  <!-- WebRTC 协议播放器 -->
                  <template v-if="detectProtocol(getCameraById(zoomedCameraId).stream) === 'webrtc'">
                    <ZLMRTCClientPlayer
                        :camera-info="{
                        cameraId: getCameraById(zoomedCameraId).id,
                        cameraName: getCameraById(zoomedCameraId).name,
                        status: getCameraById(zoomedCameraId).status,
                        playUrl: getCameraById(zoomedCameraId).stream,
                        width: getCameraById(zoomedCameraId).width || 1280,
                        height: getCameraById(zoomedCameraId).height || 720
                      }"
                        :fallback-image="getCameraById(zoomedCameraId).image"
                        @loaded="calculateVideoPosition"
                    />
                  </template>

                  <!-- HTTP-FLV 协议播放器 -->
                  <template v-else>
                    <FlvjsPlayer
                        :source-url="getCameraById(zoomedCameraId).stream"
                        :source-type="'video/x-flv'"
                        :fallback-image="getCameraById(zoomedCameraId).image"
                        :alt-text="getCameraById(zoomedCameraId).name"
                        @loaded="calculateVideoPosition"
                    />
                  </template>
                </template>

                <!-- 无视频流：显示备用图片 -->
                <template v-else>
                  <img :alt="getCameraById(zoomedCameraId).name" class="max-w-full max-h-full object-contain opacity-70" :src="getCameraById(zoomedCameraId).image"/>
                </template>
              </div>

              <!-- ==================== 绘制识别框UI ==================== -->

              <!-- 绘制状态提示 -->
              <div v-if="isDrawing" class="absolute top-2 left-2 bg-black/70 text-green-400 text-[10px] px-2 py-1 rounded">
                绘制识别框：已选 {{ drawingPoints.length }}/4 个点
              </div>

              <!-- 已绘制的点位标记 -->
              <div
                  v-for="(point, index) in drawingPoints"
                  :key="index"
                  class="absolute w-3 h-3 bg-green-400 rounded-full border-2 border-white"
                  :style="{
                  left: `calc(var(--video-left, 0%) + ${point[0] * 100}% * var(--video-width-ratio, 1))`,
                  top: `calc(var(--video-top, 0%) + ${point[1] * 100}% * var(--video-height-ratio, 1))`,
                  transform: 'translate(-50%, -50%)'
                }"
              >
                <div class="absolute -top-6 left-1/2 transform -translate-x-1/2 bg-black/70 text-white text-[8px] px-1 py-0.5 rounded">
                  {{ index + 1 }}
                </div>
              </div>

              <!-- 绘制线条（SVG覆盖层） -->
              <svg v-if="drawingPoints.length > 1" class="absolute inset-0 w-full h-full pointer-events-none" :style="{
                transformOrigin: '0 0',
                transform: `translate(var(--video-left, 0), var(--video-top, 0)) scale(var(--video-width-ratio, 1), var(--video-height-ratio, 1))`
              }">
                <polyline
                    :points="getPolylinePoints(drawingPoints)"
                    stroke="#00ff00"
                    stroke-width="2"
                    fill="none"
                />
                <!-- 闭合线（4个点时形成矩形） -->
                <polyline
                    v-if="drawingPoints.length === 4"
                    :points="getPolylinePoints([...drawingPoints, drawingPoints[0]])"
                    stroke="#00ff00"
                    stroke-width="2"
                    fill="rgba(0, 255, 0, 0.1)"
                />
              </svg>
            </div>

            <!-- ==================== 摄像头信息浮层 ==================== -->
            <div class="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent p-2 flex flex-col justify-end">
              <!-- 摄像头名称 + 状态 -->
              <div class="flex items-center justify-between">
                <span class="text-[10px] bg-black/60 px-1.5 py-0.5 rounded border border-cyan-900/60">{{ getCameraById(zoomedCameraId).name }} | ID: {{ getCameraById(zoomedCameraId).id }}</span>
                <!-- 状态指示灯 -->
                <span v-if="getCameraById(zoomedCameraId).status === 'recording'" class="text-[8px] font-mono text-cyan-400 animate-pulse">REC ●</span>
                <span v-else-if="getCameraById(zoomedCameraId).status === 'alarm'" class="text-[8px] font-mono text-red-500 animate-pulse">ALARM !!</span>
                <span v-else-if="getCameraById(zoomedCameraId).status === 'normal'" class="text-[8px] font-mono text-green-400">ONLINE</span>
                <span v-else-if="getCameraById(zoomedCameraId).status === 'offline'" class="text-[8px] font-mono text-red-500">OFFLINE</span>
              </div>
            </div>
          </template>
        </div>
      </div>

      <!-- ==================== 模式2：网格状态（多摄像头矩阵） ==================== -->
      <div v-else class="monitor-grid">

        <!-- 遍历所有摄像头 -->
        <div v-for="camera in cameras" :key="camera.id" class="monitor-item" @dblclick="zoomIn(camera.id)">

          <!-- ==================== 离线状态 ==================== -->
          <template v-if="camera.status === 'offline'">
            <div class="flex flex-col items-center justify-center h-full">
              <Icon icon="material-symbols:video-camera-back-rounded" class="text-3xl text-slate-700" />
              <span class="text-[10px] text-slate-600 mt-2 italic font-mono uppercase tracking-widest leading-none">Signal Lost_{{ camera.id.toString().padStart(2, '0') }}</span>
              <span class="text-[8px] text-red-500 font-bold mt-1">{{ camera.error }}</span>
            </div>
          </template>

          <!-- ==================== 在线状态 ==================== -->
          <template v-else>

            <!-- 有视频流：显示播放器 -->
            <template v-if="camera.stream">
              <div class="w-full h-full flex items-center justify-center">

                <!-- WebRTC 协议播放器 -->
                <template v-if="detectProtocol(camera.stream) === 'webrtc'">
                  <ZLMRTCClientPlayer
                      :camera-info="{
                      cameraId: camera.id,
                      cameraName: camera.name,
                      status: camera.status,
                      playUrl: camera.stream,
                      width: camera.width || 1280,
                      height: camera.height || 720
                    }"
                      :fallback-image="camera.image"
                  />
                </template>

                <!-- HTTP-FLV 协议播放器 -->
                <template v-else>
                  <FlvjsPlayer
                      :source-url="camera.stream"
                      :source-type="'video/x-flv'"
                      :fallback-image="camera.image"
                      :alt-text="camera.name"
                  />
                </template>
              </div>
            </template>

            <!-- 无视频流：显示备用图片 -->
            <template v-else>
              <div class="w-full h-full flex items-center justify-center">
                <img :alt="camera.name" class="max-w-full max-h-full object-contain opacity-70" :src="camera.image"/>
              </div>
            </template>

            <!-- ==================== 摄像头信息浮层 ==================== -->
            <div class="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent p-2 flex flex-col justify-end">
              <!-- 摄像头名称 + 状态 -->
              <div class="flex items-center justify-between">
                <span class="text-[10px] bg-black/60 px-1.5 py-0.5 rounded border border-cyan-900/60">{{ camera.name }} | ID: {{ camera.id }}</span>
                <span v-if="camera.status === 'recording'" class="text-[8px] font-mono text-cyan-400 animate-pulse">REC ●</span>
                <span v-else-if="camera.status === 'alarm'" class="text-[8px] font-mono text-red-500 animate-pulse">ALARM !!</span>
                <span v-else-if="camera.status === 'normal'" class="text-[8px] font-mono text-green-400">ONLINE</span>
                <span v-else-if="camera.status === 'offline'" class="text-[8px] font-mono text-red-500">OFFLINE</span>
              </div>
            </div>

          </template>
        </div>

        <div v-if="loading && cameras.length === 0" class="flex items-center justify-center h-full">
          <p class="text-sm text-cyan-400 animate-pulse">正在加载摄像头信息...</p>
        </div>
        <div v-if="error && cameras.length === 0" class="flex items-center justify-center h-full">
          <p class="text-sm text-red-400">没检测到摄像头数据，请检查配置文件！错误信息：{{ error }}</p>
        </div>

      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
<<<<<<< HEAD
import { Icon } from '@iconify/vue/dist/offline';
import SmartVideoPlayer from './SmartVideoPlayer.vue';
import VideoPlayer from './VideoPlayer.vue';
=======
import { Icon } from '@iconify/vue';
import ZLMRTCClientPlayer from './WebRTC.vue';
import FlvjsPlayer from './HTTP-FLV.vue';
>>>>>>> webrtc

console.log('MonitorGrid component script loaded');
console.log('Flvjs/ZLMRTCClient Player imported:', typeof FlvjsPlayer !== 'undefined');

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

// 绘制识别框相关状态
const isDrawing = ref(false);
const drawingPoints = ref([]);
const videoContainer = ref(null);
const videoContent = ref(null);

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
  resetDrawing();
  console.log('缩小摄像头');
}

// 开始绘制识别框
function startDrawing() {
  isDrawing.value = true;
  drawingPoints.value = [];
  console.log('开始绘制识别框');
  
  // 计算视频元素的位置和缩放比例
  calculateVideoPosition();
}

// 计算视频元素的位置和缩放比例
function calculateVideoPosition() {
  try {
    if (!videoContainer.value || !videoContent.value) {
      console.warn('Video container or content not found');
      return;
    }
    
    const videoElement = videoContent.value.querySelector('video') || videoContent.value.querySelector('img');
    if (!videoElement) {
      console.warn('Video element not found');
      return;
    }
    
    const containerRect = videoContainer.value.getBoundingClientRect();
    const videoRect = videoElement.getBoundingClientRect();
    
    // 计算视频元素在容器中的位置（相对于容器）
    const left = ((videoRect.left - containerRect.left) / containerRect.width) * 100;
    const top = ((videoRect.top - containerRect.top) / containerRect.height) * 100;
    
    // 计算视频元素的宽度和高度比例
    const widthRatio = videoRect.width / containerRect.width;
    const heightRatio = videoRect.height / containerRect.height;
    
    // 设置CSS变量
    videoContainer.value.style.setProperty('--video-left', `${left}%`);
    videoContainer.value.style.setProperty('--video-top', `${top}%`);
    videoContainer.value.style.setProperty('--video-width-ratio', widthRatio);
    videoContainer.value.style.setProperty('--video-height-ratio', heightRatio);
    
    console.log('视频位置计算完成:', { left, top, widthRatio, heightRatio });
  } catch (error) {
    console.error('Error calculating video position:', error);
  }
}

// 处理视频点击事件
function handleVideoClick(event) {
  try {
    if (!isDrawing.value || drawingPoints.value.length >= 4) return;
    
    // 获取视频元素或图片元素的位置
    const videoElement = event.currentTarget.querySelector('video') || event.currentTarget.querySelector('img');
    if (!videoElement) {
      console.warn('未找到视频或图片元素');
      return;
    }
    
    const rect = videoElement.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width).toFixed(3);
    const y = ((event.clientY - rect.top) / rect.height).toFixed(3);
    
    drawingPoints.value.push([parseFloat(x), parseFloat(y)]);
    console.log('添加坐标点:', [x, y]);
    
    // 完成四个点绘制
    if (drawingPoints.value.length === 4) {
      submitRegion();
    }
  } catch (error) {
    console.error('Error handling video click:', error);
  }
}

// 重置绘制
function resetDrawing() {
  isDrawing.value = false;
  drawingPoints.value = [];
  console.log('重置绘制');
}

// 生成 SVG polyline 的 points 属性
function getPolylinePoints(points) {
  return points.map(p => `${p[0] * 100} ${p[1] * 100}`).join(' ');
}

// 提交识别区域
async function submitRegion() {
  const camera = getCameraById(zoomedCameraId.value);
  if (!camera || !camera.id || !camera.name) {
    console.error('摄像头信息不完整');
    resetDrawing();
    return;
  }
  
  // 使用摄像头的实际尺寸进行坐标转换
  const width = camera.width || 1280;
  const height = camera.height || 720;
  
  // 转换相对坐标为实际视频尺寸范围内的绝对坐标
  const absolutePoints = drawingPoints.value.map(point => [
    Math.min(Math.round(point[0] * width), width),
    Math.min(Math.round(point[1] * height), height)
  ]);
  
  const regionData = {
    name: "前门核心检测区",
    region_type: "detection",
    description: "监控大屏动态下发",
    points: absolutePoints
  };
  
  const jsonString = JSON.stringify(regionData, null, 2);
  console.log('提交识别区域:', regionData);
  
  // 弹出确认对话框
  if (confirm('确认发送修改区域识别框请求吗？')) {
    try {
      const response = await fetch(`/api/alarm/config/regions/${camera.id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: jsonString
      });
      
      if (!response.ok) {
        throw new Error(`网络响应错误: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('接口返回:', data);
      
      if (data.code === 200) {
        alert(`已成功将坐标发送给服务器\n\n发送的JSON数据:\n${jsonString}`);
      } else {
        throw new Error('接口返回错误');
      }
    } catch (error) {
      console.error('提交识别区域失败:', error);
      alert(`提交失败: ${error.message}\n\n发送的JSON数据:\n${jsonString}`);
    } finally {
      resetDrawing();
    }
  } else {
    // 用户取消
    resetDrawing();
  }
}

// 根据ID获取摄像头对象
function getCameraById(id) {
  return cameras.value.find(camera => camera.id === id) || {};
}

// 检测视频链接的协议类型
function detectProtocol(url) {
  if (url.includes('/webrtc?')) {
    return 'webrtc';
  } else if (url.endsWith('.flv') || url.includes('.flv?')) {
    return 'httpflv';
  } else {
    return 'unknown';
  }
}

// 从API获取摄像头信息
async function fetchCameras() {
  console.log('fetchCameras函数被调用');
  loading.value = true;
  error.value = '';
  
  try {
    console.log('开始获取摄像头信息...');
    console.log('API地址:', 'http://127.0.0.1:8896/api/camera/live/list');
    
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
        // 构建摄像头对象，保留原有配置中的 stream 和 image 信息
        const existingCamera = props.config.cameras?.find(c => c.id === camera.cameraId) || {};
        
        return {
          id: camera.cameraId,
          name: camera.cameraName,
          status: camera.status,
          stream: camera.playUrl || existingCamera.stream || '',
          image: existingCamera.image || '/images/placeholder.svg',
          error: existingCamera.error || '',
          width: camera.width || 1280,
          height: camera.height || 720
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
      stream: '/live/cam1.live.flviiiiiiiiiii',
      image: '/images/placeholder.svg',
      width: 1280,
      height: 720
    },
    {
      id: 2,
      name: 'CAM_02 北候车厅 2F',
      status: 'recording',
      stream: '/live/cam2.live.flv',
      image: '/images/placeholder.svg',
      width: 1280,
      height: 720
    },
    {
      id: 3,
      name: 'CAM_03 3 号月台 - 地磁端',
      status: 'normal',
      image: '/images/placeholder.svg',
      width: 1280,
      height: 720
    },
    {
      id: 4,
      name: 'CAM_04 4 号',
      status: 'normal',
      image: '/images/placeholder.svg',
      width: 1280,
      height: 720
    },

    {
      id: 3,
      name: 'CAM_04 4 号',
      status: 'normal',
      stream: '/live/cam2.live.flv',
      image: '/images/placeholder.svg',
      width: 1280,
      height: 720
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
  
  // 监听窗口大小改变事件
  window.addEventListener('resize', calculateVideoPosition);
});

// 组件卸载时清理
onUnmounted(() => {
  // 移除窗口大小改变事件监听器
  window.removeEventListener('resize', calculateVideoPosition);
});
</script>

<style scoped>
/* 放大状态下的容器样式 */
.monitor-item {
  position: relative;
  background: #000;
  flex-shrink: 0;
}
</style>