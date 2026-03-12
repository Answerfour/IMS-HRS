<template>
  <div class="glass-card p-4">
    <div class="section-title">
      <span class="iconify text-cyan-400" data-icon="material-symbols:folder-managed-rounded"></span>
      <span>{{ config.title }}</span>
    </div>
    <div class="grid grid-cols-2 gap-4">
      <div v-for="i in 4" :key="i" class="flex flex-col items-center justify-center p-4 bg-slate-800/30 border border-cyan-500/20 rounded hover:bg-cyan-900/30 transition-all hover:border-cyan-400 group">
        <span class="iconify text-xl text-cyan-400 group-hover:scale-110 transition" data-icon="material-symbols:folder-managed-rounded"></span>
        <span class="text-[10px] mt-2 text-center"></span>
      </div>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  config: {
    type: Object,
    default: () => ({
      title: '智能运维功能入口',
      items: []
    })
  }
});
</script>

<style scoped>
</style>