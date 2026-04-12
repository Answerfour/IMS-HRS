<template>
  <div class="relative w-full h-full flex items-center justify-center bg-black">
    <!-- 备用图片 -->
    <video 
      ref="videoRef" 
      class="max-w-full max-h-full object-contain opacity-100" 
      autoplay 
      muted 
      playsinline
    >
      您的浏览器不支持视频播放
    </video>
    <!-- 备用图片 -->
    <img v-if="showFallback" :alt="altText" class="max-w-full max-h-full object-contain opacity-100" :src="fallbackImage"/>
    <!-- 错误提示 -->
    <div v-if="hasError" class="absolute inset-0 flex items-center justify-center bg-black/70">
      <div class="text-center">
        <span class="iconify text-3xl text-red-500 mb-2" data-icon="material-symbols:error-outline"></span>
        <p class="text-sm text-white">视频流加载失败</p>
        <p class="text-xs text-gray-400 mt-2">{{ sourceUrl }}</p>
      </div>
    </div>
    <!-- 视频格式标识 -->
    <div class="absolute bottom-2 left-2 bg-black/70 text-white text-[8px] px-1.5 py-0.5 rounded">
      WebRTC
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, onUnmounted } from 'vue';

const props = defineProps({
  sourceUrl: {
    type: String,
    required: true
  },
  fallbackImage: {
    type: String,
    default: '/images/placeholder.svg'
  },
  altText: {
    type: String,
    default: '视频流'
  }
});

const emit = defineEmits(['loaded']);

const videoRef = ref(null);
const showFallback = ref(false);
const hasError = ref(false);
let rtcClient = null;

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
  
  if (typeof window.ZLMRTCClient === 'undefined') {
    console.error('ZLMRTCClient is still not available');
    handleVideoError();
    return;
  }
  
  if (rtcClient) {
    rtcClient.close();
  }
  
  if (videoRef.value) {
    try {
      // 检查ZLMRTCClient的结构
      console.log('ZLMRTCClient structure:', Object.keys(window.ZLMRTCClient));
      
      // 使用正确的方式创建Endpoint实例
      if (window.ZLMRTCClient.Endpoint) {
        // 解析playUrl，获取app和stream参数
        const urlParams = new URLSearchParams(props.sourceUrl.split('?')[1]);
        const app = urlParams.get('app') || 'live';
        const stream = urlParams.get('stream') || '';
        
        if (!stream) {
          console.error('Invalid WebRTC stream URL:', props.sourceUrl);
          handleVideoError();
          return;
        }
        
        // 构建zlmsdpUrl
        const baseUrl = props.sourceUrl.split('?')[0];
        const zlmsdpUrl = `${baseUrl}?app=${app}&stream=${stream}&type=play`;
        
        console.log('Creating ZLMRTCClient.Endpoint with options:', {
          element: videoRef.value,
          zlmsdpUrl: zlmsdpUrl,
          recvOnly: true,
          videoEnable: true,
          audioEnable: false,
          debug: true
        });
        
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
            emit('loaded');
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

// 监听sourceUrl变化
watch(() => props.sourceUrl, () => {
  hasError.value = false;
  showFallback.value = false;
  
  // 清理之前的播放器
  if (rtcClient) {
    rtcClient.close();
    rtcClient = null;
  }
  
  initWebRtcPlayer();
});

// 组件卸载时清理
onUnmounted(() => {
  if (rtcClient) {
    rtcClient.close();
  }
});
</script>

<style scoped>
</style>