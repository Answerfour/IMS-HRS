<template>
  <header class="h-16 flex items-center justify-between px-6 bg-slate-900/50 border-b border-cyan-500/30 relative z-10 backdrop-blur-md">
  <div class="flex items-center gap-4">
    <div class="h-6 w-[1px] bg-slate-700 ml-2"></div>    <!-- 垂直分隔线 -->
    <div class="flex items-center gap-2 ml-2">    <!-- 文本区域 -->
      <span class="text-cyan-100 font-bold tracking-widest uppercase">Online</span>      <!-- 填入内容，例如 "ONLINE" -->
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
      <!-- 员工注意手册按钮 -->
      <button class="btn" @click="$emit('show-manual')">
        <Icon icon="material-symbols:menu-book-rounded" class="mr-1" />
        员工手册
      </button>
    </div>
  </header>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import { Icon } from '@iconify/vue';

const props = defineProps({
  config: {
    type: Object,
    default: () => ({
      title: '智慧高铁站监控系统',
      systemStatus: '系统运行正常: 8天',
    })
  }
});

const emit = defineEmits(['show-manual']);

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