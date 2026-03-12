<template>
  <div class="glass-card p-4">
    <div class="section-title">
      <span class="iconify text-cyan-400" data-icon="material-symbols:folder-managed-rounded"></span>
      <span>{{ config.title }}</span>
    </div>
    <div class="grid grid-cols-2 gap-4">
      <a v-for="item in config.items" :key="item.id" :href="item.link" class="flex flex-col items-center justify-center p-4 bg-slate-800/30 border border-cyan-500/20 rounded hover:bg-cyan-900/30 transition-all hover:border-cyan-400 group">
        <span class="iconify text-xl text-cyan-400 group-hover:scale-110 transition" :data-icon="item.icon"></span>
        <span class="text-[10px] mt-2 text-center">{{ item.name }}</span>
      </a>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  config: {
    type: Object,
    default: () => ({
      title: '智能运维功能入口',
      items: [
        {
          id: 1,
          name: '历史记录库',
          icon: 'material-symbols:history-rounded',
          link: '#'
        },
        {
          id: 2,
          name: '结构化数据导出',
          icon: 'material-symbols:file-download-rounded',
          link: '#'
        },
        {
          id: 3,
          name: 'AI 模型管理',
          icon: 'material-symbols:psychology-rounded',
          link: '#'
        },
        {
          id: 4,
          name: '全局系统配置',
          icon: 'material-symbols:settings-applications-rounded',
          link: '#'
        }
      ]
    })
  }
});
</script>

<style scoped>
</style>