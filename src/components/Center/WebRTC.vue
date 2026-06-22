<template>
  <div class="relative w-full h-full flex items-center justify-center bg-black">
    <!-- Video element -->
    <video ref="videoRef" class="max-w-full max-h-full object-contain opacity-100" autoplay muted playsinline>
      Your browser does not support HTTP-FLV protocol playback
    </video>
    <!-- Fallback image -->
    <img v-if="showFallback" :alt="cameraInfo.cameraName" class="max-w-full max-h-full object-contain opacity-10" :src="fallbackImage"/>
    <!-- Error message -->
    <div v-if="hasError" class="absolute inset-0 flex items-center justify-center bg-black/70">
      <div class="text-center">
        <span class="iconify text-3xl text-red-500 mb-2" data-icon="material-symbols:error-outline"></span>
        <p class="text-sm text-white">WebRTC协议及相关播放器加载失败</p>
        <p class="text-xs text-gray-400 mt-2">{{ cameraInfo.playUrl }}</p>
      </div>
    </div>
    <!-- Camera information -->
    <div class="absolute top-2 left-2 bg-black/70 text-white text-xs px-2 py-1 rounded flex items-center gap-2">
      <span>{{ cameraInfo.cameraName }}</span>
      <span :class="['inline-block w-2 h-2 rounded-full', statusClass]"></span>
      <span class="text-[8px]">{{ cameraInfo.status }}</span>
    </div>
    <!-- Video format indicator -->
    <div class="absolute top-2 left-2 bg-green-400/50 text-white text-[10px] px-1.5 py-0.5 rounded">
      WebRTC
    </div>
    <!-- Resolution information -->
    <div class="absolute bottom-2 right-2 bg-black/70 text-white text-[80px] px-1.5 py-0.5 rounded">
      {{ cameraInfo.width }}×{{ cameraInfo.height }}
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch, onUnmounted } from 'vue';

const props = defineProps({
  cameraInfo: {
    type: Object,
    required: true,
    default: () => ({
      cameraId: 0,
      cameraName: '摄像头',
      status: 'offline',
      playUrl: '',
      width: 1280,
      height: 720
    })
  },
  fallbackImage: {
    type: String,
    default: '/images/placeholder.svg'
  }
});

const emit = defineEmits(['loaded']);

const videoRef = ref(null);
const showFallback = ref(false);
const hasError = ref(false);
let rtcClient = null;

// 计算状态样式
const statusClass = computed(() => {
  return props.cameraInfo.status === 'online' ? 'bg-green-500' : 'bg-red-500';
});

// 处理视频错误
function handleVideoError() {
  hasError.value = true;
  showFallback.value = true;
  console.log('视频流加载失败，使用备用图片');
}

// 动态加载ZLMRTCClient.js
function loadZLMRTCClient() {
  return new Promise((resolve, reject) => {
    console.log('loadZLMRTCClient called');
    const script = document.createElement('script');
    script.src = '/ZLMRTCClient.js';
    script.onload = function() {
      console.log('ZLMRTCClient.js loaded');
      resolve();
    };
    script.onerror = function(error) {
      console.error('Error loading ZLMRTCClient.js:', error);
      reject(error);
    };
    console.log('Appending script to head');
    document.head.appendChild(script);
    console.log('Script appended to head');
  });
}

// 开始WebRTC播放
function startWebRtcPlay() {
  console.log('startWebRtcPlay called');
  console.log('window.ZLMRTCClient:', typeof window.ZLMRTCClient);
  
  // 检查摄像头状态
  if (props.cameraInfo.status !== 'online') {
    console.error('Camera is not online:', props.cameraInfo.status);
    handleVideoError();
    return;
  }
  
  if (typeof window.ZLMRTCClient === 'undefined') {
    console.error('ZLMRTCClient is still not available');
    handleVideoError();
    return;
  }
  
  if (rtcClient) {
    try {
      rtcClient.close();
    } catch (error) {
      console.error('Error closing rtcClient:', error);
    }
    rtcClient = null;
  }
  
  if (videoRef.value) {
    try {
      // 检查ZLMRTCClient的结构
      console.log('ZLMRTCClient structure:', Object.keys(window.ZLMRTCClient));
      
      // 使用正确的方式创建Endpoint实例
      if (window.ZLMRTCClient.Endpoint) {
        // 解析playUrl，获取app和stream参数
        const urlParams = new URLSearchParams(props.cameraInfo.playUrl.split('?')[1]);
        const app = urlParams.get('app') || 'live';
        const stream = urlParams.get('stream') || '';
        
        if (!stream) {
          console.error('Invalid WebRTC stream URL:', props.cameraInfo.playUrl);
          handleVideoError();
          return;
        }
        
        // 构建zlmsdpUrl，替换host.docker.internal为127.0.0.1
        let baseUrl = props.cameraInfo.playUrl.split('?')[0];
        baseUrl = baseUrl.replace('http://host.docker.internal:8080', 'http://127.0.0.1:8080');
        const zlmsdpUrl = `${baseUrl}?app=${app}&stream=${stream}&type=play`;
        
        console.log('Creating ZLMRTCClient.Endpoint with options:', {
          element: videoRef.value,
          zlmsdpUrl: zlmsdpUrl,
          recvOnly: true,
          videoEnable: true,
          audioEnable: false,
          debug: true
        });
        
        // 确保视频元素存在且可用
        if (!videoRef.value) {
          console.error('Video element is null or undefined');
          handleVideoError();
          return;
        }
        
        rtcClient = new window.ZLMRTCClient.Endpoint({
          element: videoRef.value,
          zlmsdpUrl: zlmsdpUrl,
          recvOnly: true,
          videoEnable: true,
          audioEnable: false,
          debug: true
        });
        console.log('ZLMRTCClient.Endpoint instance created');
        
        // 监听事件
        rtcClient.on(window.ZLMRTCClient.Events.WEBRTC_ON_REMOTE_STREAMS, (stream) => {
          console.log('WebRTC remote stream received:', stream);
          if (videoRef.value) {
            videoRef.value.srcObject = stream;
            hasError.value = false;
            showFallback.value = false;
            // 等待视频元素尺寸稳定后再触发loaded事件
            setTimeout(() => {
              console.log('WebRTC video stream received, emitting loaded event');
              emit('loaded');
            }, 100);
          }
        });
        
        rtcClient.on(window.ZLMRTCClient.Events.WEBRTC_ON_CONNECTION_STATE_CHANGE, (state) => {
          console.log('WebRTC connection state change:', state);
          if (state === 'disconnected' || state === 'failed') {
            handleVideoError();
          }
        });
        
        rtcClient.on(window.ZLMRTCClient.Events.WEBRTC_NOT_SUPPORT, () => {
          console.error('WebRTC is not supported');
          handleVideoError();
        });
        
        rtcClient.on(window.ZLMRTCClient.Events.WEBRTC_ICE_CANDIDATE_ERROR, (error) => {
          console.error('WebRTC ICE candidate error:', error);
          handleVideoError();
        });
        
        rtcClient.on(window.ZLMRTCClient.Events.WEBRTC_OFFER_ANWSER_EXCHANGE_FAILED, (error) => {
          console.error('WebRTC offer/answer exchange failed:', error);
          handleVideoError();
        });
        
        // RTCEndpoint在构造函数中会自动开始连接
        console.log('WebRTC connection started');
      } else {
        console.error('ZLMRTCClient.Endpoint is not available');
        handleVideoError();
      }
    } catch (error) {
      console.error('Error initializing WebRTC player:', error);
      handleVideoError();
    }
  } else {
    console.error('Cannot initialize WebRTC player: video element not found');
    handleVideoError();
  }
}

// 初始化WebRTC播放器
function initWebRtcPlayer() {
  console.log('initWebRtcPlayer called');
  console.log('window.ZLMRTCClient:', typeof window.ZLMRTCClient);
  
  if (typeof window.ZLMRTCClient === 'undefined') {
    console.error('ZLMRTCClient is not loaded');
    // 尝试动态加载ZLMRTCClient.js
    loadZLMRTCClient().then(() => {
      console.log('ZLMRTCClient loaded successfully');
      console.log('window.ZLMRTCClient after load:', typeof window.ZLMRTCClient);
      startWebRtcPlay();
    }).catch(error => {
      console.error('Failed to load ZLMRTCClient:', error);
      handleVideoError();
    });
  } else {
    console.log('ZLMRTCClient is already loaded');
    startWebRtcPlay();
  }
}

// 组件挂载时
onMounted(() => {
  // 提前加载ZLMRTCClient.js
  if (typeof window.ZLMRTCClient === 'undefined') {
    console.log('Loading ZLMRTCClient.js on mount');
    loadZLMRTCClient().then(() => {
      console.log('ZLMRTCClient.js loaded on mount');
      initWebRtcPlayer();
    }).catch(error => {
      console.error('Failed to load ZLMRTCClient.js on mount:', error);
      initWebRtcPlayer();
    });
  } else {
    console.log('ZLMRTCClient.js already loaded on mount');
    initWebRtcPlayer();
  }
});

// 监听cameraInfo变化
watch(() => props.cameraInfo, () => {
  hasError.value = false;
  showFallback.value = false;
  
  // 清理之前的播放器
  if (rtcClient) {
    rtcClient.close();
    rtcClient = null;
  }
  
  initWebRtcPlayer();
}, { deep: true });

// 组件卸载时清理
onUnmounted(() => {
  if (rtcClient) {
    rtcClient.close();
  }
});
</script>

<style scoped>
</style>