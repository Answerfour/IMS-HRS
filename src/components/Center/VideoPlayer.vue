<template>
  <div class="relative w-full h-full flex items-center justify-center bg-black">
    <!-- 备用图片 --><!-- w-full h-full 类使视频和图片占满整个父容器， object-cover 确保内容按比例填充，不拉伸变形。 -->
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
      FLV
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, onUnmounted } from 'vue';
import flvjs from 'flv.js';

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
let flvPlayer = null;

// 处理视频错误
function handleVideoError() {
  hasError.value = true;
  showFallback.value = true;
  console.log('视频流加载失败，使用备用图片');
}

// 初始化FLV播放器
function initFlvPlayer() {
  if (typeof flvjs === 'undefined') {
    console.error('flvjs is not loaded');
    handleVideoError();
    return;
  }
  
  if (flvPlayer) {
    flvPlayer.destroy();
  }
  
  if (videoRef.value && flvjs.isSupported()) {
    flvPlayer = flvjs.createPlayer({
      type: 'flv',
      url: props.sourceUrl
    });
    
    flvPlayer.attachMediaElement(videoRef.value);
    flvPlayer.load();
    
    flvPlayer.play().catch(error => {
      console.error('Error playing FLV stream:', error);
      handleVideoError();
    });
    
    flvPlayer.on(flvjs.Events.LOADED_METADATA, () => {
      hasError.value = false;
      showFallback.value = false;
      emit('loaded');
    });
    
    flvPlayer.on(flvjs.Events.ERROR, (errType, errDetail) => {
      console.error('FLV player error:', errType, errDetail);
      handleVideoError();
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
  if (props.sourceType === 'video/x-flv') {
    initFlvPlayer();
  } else {
    if (videoRef.value) {
        videoRef.value.src = props.sourceUrl;
        videoRef.value.addEventListener('loadedmetadata', () => {
          hasError.value = false;
          showFallback.value = false;
          emit('loaded');
        });
        videoRef.value.addEventListener('error', handleVideoError);
        videoRef.value.load();
      }
  }
});

// 监听sourceUrl变化
watch(() => props.sourceUrl, () => {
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