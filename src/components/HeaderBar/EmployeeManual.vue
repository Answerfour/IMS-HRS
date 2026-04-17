<template>
  <div v-if="open" class="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
    <div class="glass-card w-full max-w-2xl max-h-[80vh] flex flex-col" :class="{ 'minimized': isMinimized }">
      
      <!-- 弹窗头部 -->
      <div class="bg-slate-900/60 p-4 border-b border-cyan-500/30 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <Icon icon="material-symbols:menu-book-rounded" class="text-cyan-400" />
          <h2 class="text-sm font-bold tracking-tight">员工注意手册</h2>
        </div>
        <div class="flex items-center gap-2">
          <button class="w-8 h-8 rounded bg-cyan-900/60 border border-cyan-400 hover:bg-cyan-600 flex items-center justify-center text-sm text-cyan-300 transition-all shadow-[0_0_8px_rgba(0,180,255,0.5)]" @click="isMinimized = !isMinimized">
            <Icon icon="material-symbols:minimize-rounded" />
          </button>
          <button class="w-8 h-8 rounded bg-cyan-900/60 border border-cyan-400 hover:bg-cyan-600 flex items-center justify-center text-sm text-cyan-300 transition-all shadow-[0_0_8px_rgba(0,180,255,0.5)]" @click="$emit('close')">
            <Icon icon="material-symbols:close-rounded" />
          </button>
        </div>
      </div>

      <!-- 弹窗内容 -->
      <div v-if="!isMinimized" class="flex-1 p-4 overflow-y-auto">
        <h3 class="text-lg font-bold text-cyan-400 mb-4">员工注意手册 this is a test</h3>
        <div class="space-y-6">
          <section v-for="section in manualContent" :key="section.id">
            <h4 class="font-bold text-cyan-300 mb-2">{{ section.title }}</h4>
            <ul v-if="section.items" class="list-disc list-inside space-y-1 text-slate-300">
              <li v-for="(item, index) in section.items" :key="index">{{ item }}</li>
            </ul>
            <div v-else class="text-slate-300">{{ section.content }}</div>
          </section>
        </div>
      </div>

      <div v-else class="h-12 flex items-center justify-center">
        <p class="text-sm text-cyan-400">员工注意手册 (已最小化) this is a test too </p>
      </div>
      
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { Icon } from '@iconify/vue/dist/offline';
import manualContent from '../../assets/data/employeeManual.js';

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  }
});
const emit = defineEmits(['close']);

const isMinimized = ref(false);
</script>
