<template>
  <header class="h-16 flex items-center justify-between px-6 bg-slate-900/50 border-b border-cyan-500/30 relative z-10 backdrop-blur-md">
  <div class="flex items-center gap-4">
    <div class="h-6 w-[1px] bg-slate-700 ml-2"></div>    <!-- 垂直分隔线 -->
    <div class="flex items-center gap-2 ml-2">    <!-- 文本区域 -->
      <span :class="['font-bold tracking-widest uppercase', isConnected ? 'text-green-400' : 'text-red-400']">
        {{ isConnected ? '在线状态，网络连接正常' : '离线状态，请检测网络情况' }}
      </span>      <!-- 填入内容，例如 "ONLINE" -->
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
import { Icon } from '@iconify/vue/dist/offline';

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
const isConnected = ref(true); // 默认是连接状态
let timeInterval = null;
let connectionCheckInterval = null;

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

// 检测后端连接状态
async function checkBackendConnection() {
  try {
    // 发送一个简单的请求到后端API
    const response = await fetch('/api/camera/live/list', {
      method: 'GET',
      timeout: 5000 // 5秒超时
    });
    // 如果响应成功，设置为连接状态
    isConnected.value = response.ok;
  } catch (error) {
    // 如果发生错误，设置为断开状态
    isConnected.value = false;
  }
}

onMounted(() => {
  updateTime();
  timeInterval = setInterval(updateTime, 1000);
  
  // 立即检测一次连接状态
  checkBackendConnection();
  // 每1秒检测一次连接状态
  connectionCheckInterval = setInterval(checkBackendConnection, 1000);
});

onUnmounted(() => {
  if (timeInterval) {
    clearInterval(timeInterval);
  }
  if (connectionCheckInterval) {
    clearInterval(connectionCheckInterval);
  }
});
</script>

<style scoped>
</style>