<template>
  <header class="h-16 flex items-center justify-between px-6 bg-slate-900/50 border-b border-cyan-500/30 relative z-10 backdrop-blur-md">
    <div class="flex items-center gap-4">
      <button v-if="config.showBackButton" class="flex items-center gap-2 px-3 py-1 bg-cyan-900/40 border border-cyan-500/50 rounded hover:bg-cyan-800/60 transition text-sm">
        <span class="iconify" data-icon="material-symbols:arrow-back-rounded"></span>
        返回主控
      </button>
      <div class="h-6 w-[1px] bg-slate-700 ml-2"></div>
      <div class="flex items-center gap-2 ml-2">
        <span class="text-cyan-100 font-bold tracking-widest uppercase"></span>
      </div>
    </div>
    <div class="absolute left-1/2 -translate-x-1/2 text-center pointer-events-none">
      <h1 class="text-2xl font-black bg-clip-text text-transparent bg-gradient-to-b from-cyan-100 to-cyan-500 tracking-widest drop-shadow-[0_0_15px_rgba(0,180,255,0.5)]">
        {{ config.title }}
      </h1>
    </div>
    <div class="flex items-center gap-6">
      <div class="text-right">
        <p class="text-lg font-mono font-bold text-cyan-300 transition-all">{{ currentTime }}</p>
        <div class="flex items-center justify-end gap-2">
          <span class="status-indicator status-online"></span>
          <p class="text-[10px] text-slate-400">{{ config.systemStatus }}</p>
        </div>
      </div>
      <button v-if="config.showFullscreenButton" class="p-2 bg-cyan-500/10 border border-cyan-500/30 rounded text-cyan-400 hover:bg-cyan-500/20">
        <span class="iconify" data-icon="material-symbols:fullscreen"></span>
      </button>
    </div>
  </header>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';

const props = defineProps({
  config: {
    type: Object,
    default: () => ({
      title: '高铁车站智能监控大屏',
      systemStatus: '系统运行正常: 452天',
      showBackButton: true,
      showFullscreenButton: true
    })
  }
});

const currentTime = ref('');
let timeInterval = null;

function updateTime() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  currentTime.value = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

onMounted(() => {
  updateTime();
  timeInterval = setInterval(updateTime, 1000);
});

onUnmounted(() => {
  if (timeInterval) {
    clearInterval(timeInterval);
  }
});
</script>

<style scoped>
</style>