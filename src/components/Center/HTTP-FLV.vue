<template>
  <div class="relative w-full h-full flex items-center justify-center bg-black">
    <!-- Video element -->
    <video ref="videoRef" class="max-w-full max-h-full object-contain opacity-100" autoplay muted playsinline>
      Your browser does not support WebRTC protocol playback
    </video>
    <!-- Error message -->
    <div v-if="hasError" class="absolute inset-0 flex items-center justify-center bg-black/70">
      <div class="text-center">
        <span class="iconify text-3xl text-red-500 mb-2" data-icon="material-symbols:error-outline"></span>
        <p class="text-sm text-white">HTTP-FLV协议及相关播放器加载失败</p>
        <p class="text-xs text-gray-400 mt-2">{{ sourceUrl }}</p>
      </div>
    </div>
    <!-- Video format indicator -->
    <div class="absolute top-2 left-2 bg-green-400/50 text-white text-[10px] px-1.5 py-0.5 rounded">
      HTTP-FLV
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
  altText: {
    type: String,
    default: '视频流'
  }
});

const emit = defineEmits(['loaded']);
const videoRef = ref(null);
const hasError = ref(false);
let flvPlayer = null;

// 处理视频错误
function handleVideoError() {
  hasError.value = true;
  console.log('HTTP-FLV，请检测后端连接情况');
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