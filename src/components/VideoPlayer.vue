<template>
  <div class="relative w-full h-full" style="min-height: 200px;">
    <!-- 视频播放器 -->
    <video 
      ref="videoRef" 
      class="w-full h-full object-cover opacity-70" 
      autoplay 
      muted 
      playsinline
      style="min-height: 200px;"
    >
      您的浏览器不支持视频播放
    </video>
    <!-- 备用图片 -->
    <img v-if="showFallback" :alt="altText" class="w-full h-full object-cover opacity-70 absolute inset-0" :src="fallbackImage"/>
    <!-- 加载指示器 -->
    <div v-if="isLoading" class="absolute inset-0 flex items-center justify-center bg-black/50">
      <div class="w-8 h-8 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin"></div>
    </div>
    <!-- 错误提示 -->
    <div v-if="hasError" class="absolute inset-0 flex items-center justify-center bg-black/70">
      <div class="text-center">
        <span class="iconify text-3xl text-red-500 mb-2" data-icon="material-symbols:error-outline"></span>
        <p class="text-sm text-white">视频流加载失败</p>
        <p class="text-xs text-gray-400 mt-2">{{ sourceUrl }}</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, onUnmounted } from 'vue';

console.log('VideoPlayer component script loaded');
console.log('flvjs available:', typeof flvjs !== 'undefined');

const props = defineProps({
  sourceUrl: {
    type: String,
    required: true
  },
  sourceType: {
    type: String,
    default: 'video/mp4'
  },
  fallbackImage: {
    type: String,
    default: ''
  },
  altText: {
    type: String,
    default: '视频流'
  }
});

const videoRef = ref(null);
const showFallback = ref(false);
const isLoading = ref(true);
const hasError = ref(false);
let flvPlayer = null;

// 处理视频错误
function handleVideoError() {
  isLoading.value = false;
  hasError.value = true;
  showFallback.value = true;
  console.log('视频流加载失败，使用备用图片');
}

// 初始化FLV播放器
function initFlvPlayer() {
  console.log('Initializing FLV player for:', props.sourceUrl);
  console.log('flvjs is available:', typeof flvjs !== 'undefined');
  console.log('Video element available:', !!videoRef.value);
  console.log('FLV is supported:', flvjs ? flvjs.isSupported() : false);
  
  if (typeof flvjs === 'undefined') {
    console.error('flvjs is not loaded');
    handleVideoError();
    return;
  }
  
  if (flvPlayer) {
    console.log('Destroying existing FLV player');
    flvPlayer.destroy();
  }
  
  if (videoRef.value && flvjs.isSupported()) {
    console.log('Creating FLV player');
    flvPlayer = flvjs.createPlayer({
      type: 'flv',
      url: props.sourceUrl
    });
    
    console.log('Attaching media element');
    flvPlayer.attachMediaElement(videoRef.value);
    
    console.log('Loading FLV stream');
    flvPlayer.load();
    
    console.log('Playing FLV stream');
    flvPlayer.play().catch(error => {
      console.error('Error playing FLV stream:', error);
      handleVideoError();
    });
    
    // 监听播放器事件
    flvPlayer.on(flvjs.Events.LOADED_METADATA, () => {
      console.log('FLV metadata loaded successfully');
      isLoading.value = false;
      hasError.value = false;
      showFallback.value = false;
    });
    
    flvPlayer.on(flvjs.Events.ERROR, (errType, errDetail) => {
      console.error('FLV player error:', errType, errDetail);
      handleVideoError();
    });
    
    flvPlayer.on(flvjs.Events.STATISTICS_INFO, (stats) => {
      console.log('FLV player stats:', stats);
    });
  } else {
    console.error('Cannot initialize FLV player:', {
      videoElement: !!videoRef.value,
      flvSupported: flvjs ? flvjs.isSupported() : false
    });
    handleVideoError();
  }
}

// 组件挂载时
onMounted(() => {
  console.log('VideoPlayer mounted for:', props.sourceUrl);
  if (props.sourceType === 'video/x-flv') {
    initFlvPlayer();
  } else {
    // 非FLV格式，使用浏览器默认播放器
    if (videoRef.value) {
      videoRef.value.src = props.sourceUrl;
      videoRef.value.addEventListener('loadedmetadata', () => {
        isLoading.value = false;
        hasError.value = false;
        showFallback.value = false;
      });
      videoRef.value.addEventListener('error', handleVideoError);
      videoRef.value.load();
    }
  }
});

// 监听sourceUrl变化
watch(() => props.sourceUrl, () => {
  isLoading.value = true;
  hasError.value = false;
  showFallback.value = false;
  
  if (props.sourceType === 'video/x-flv') {
    initFlvPlayer();
  } else if (videoRef.value) {
    videoRef.value.src = props.sourceUrl;
    videoRef.value.load();
  }
});

// 组件卸载时清理
onUnmounted(() => {
  if (flvPlayer) {
    flvPlayer.destroy();
  }
});
</script>

<style scoped>
</style>