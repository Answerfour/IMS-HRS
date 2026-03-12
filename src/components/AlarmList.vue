<template>
  <div class="glass-card p-4 flex-1 flex flex-col min-h-0">
    <div class="section-title justify-between items-center">
      <div class="flex items-center gap-2">
        <span class="iconify text-red-500 animate-ping" data-icon="material-symbols:warning-rounded"></span>
        <span>{{ config.title }}</span>
      </div>
      <span v-if="config.live" class="text-[10px] font-mono text-red-400">LIVE STREAMS</span>
    </div>
    <div class="flex-1 overflow-y-auto alarm-list space-y-3 pr-1">
      <div v-for="alarm in config.items" :key="alarm.id" class="alarm-item">
        <div class="absolute top-0 right-0 p-1" :class="alarm.level === 'error' ? 'bg-red-600' : 'bg-amber-600'">
          <span class="text-[8px] font-bold text-white uppercase tracking-tighter">
            {{ alarm.level === 'error' ? '严重告警' : '普通预警' }}
          </span>
        </div>
        <div class="flex items-start gap-3">
          <div class="w-10 h-10 bg-slate-800 rounded flex flex-none overflow-hidden">
            <img :alt="alarm.type" class="object-cover w-full h-full" :src="alarm.image"/>
          </div>
          <div class="flex-1">
            <p class="text-[11px] font-bold" :class="alarm.level === 'error' ? 'text-red-400' : 'text-amber-400'">
              {{ alarm.type }}
            </p>
            <p v-if="alarm.area" class="text-[10px] text-slate-400 mt-1">区域: {{ alarm.area }}</p>
            <p v-if="alarm.device" class="text-[10px] text-slate-400 mt-1">设备: {{ alarm.device }}</p>
            <p v-if="alarm.threshold" class="text-[10px] text-slate-400 mt-1">{{ alarm.threshold }}</p>
            <p class="text-[10px] text-slate-500 font-mono mt-0.5">{{ alarm.time }}</p>
          </div>
        </div>
        <div v-if="alarm.device" class="mt-2 flex justify-end gap-2">
          <button class="btn">即刻处置</button>
          <button class="btn btn-primary">查看录像</button>
        </div>
      </div>
      <div v-for="alarm in config.specialAlarms" :key="alarm.id" class="alarm-item">
        <div class="absolute top-0 right-0 p-1" :class="alarm.level === 'error' ? 'bg-red-600' : 'bg-amber-600'">
          <span class="text-[8px] font-bold text-white uppercase tracking-tighter">
            {{ alarm.level === 'error' ? '严重告警' : '普通预警' }}
          </span>
        </div>
        <div class="flex items-start gap-3">
          <div class="w-10 h-10 bg-slate-800 rounded flex flex-none overflow-hidden">
            <img :alt="alarm.type" class="object-cover w-full h-full" :src="alarm.image"/>
          </div>
          <div class="flex-1">
            <p class="text-[11px] font-bold" :class="alarm.level === 'error' ? 'text-red-400' : 'text-amber-400'">
              {{ alarm.type }}
            </p>
            <p v-if="alarm.area" class="text-[10px] text-slate-400 mt-1">区域: {{ alarm.area }}</p>
            <p v-if="alarm.device" class="text-[10px] text-slate-400 mt-1">设备: {{ alarm.device }}</p>
            <p v-if="alarm.threshold" class="text-[10px] text-slate-400 mt-1">{{ alarm.threshold }}</p>
            <p class="text-[10px] text-slate-500 font-mono mt-0.5">{{ alarm.time }}</p>
          </div>
        </div>
        <div v-if="alarm.device" class="mt-2 flex justify-end gap-2">
          <button class="btn">即刻处置</button>
          <button class="btn btn-primary">查看录像</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  config: {
    type: Object,
    default: () => ({
      title: '实时视频告警流水',
      live: true,
      items: [
        {
          id: 1,
          type: '紧急求助按钮',
          level: 'warning',
          area: 'CAM_05',
          time: '16:55:15',
          image: 'https://modao.cc/agent/placeholder.svg'
        },
        {
          id: 2,
          type: '非许可闯入',
          level: 'error',
          area: 'CAM_08',
          time: '16:55:07',
          image: 'https://modao.cc/agent/placeholder.svg'
        },
        {
          id: 3,
          type: '弃置物告警',
          level: 'error',
          area: 'CAM_08',
          time: '16:54:59',
          image: 'https://modao.cc/agent/placeholder.svg'
        },
        {
          id: 4,
          type: '紧急求助按钮',
          level: 'error',
          area: 'CAM_09',
          time: '16:54:51',
          image: 'https://modao.cc/agent/placeholder.svg'
        },
        {
          id: 5,
          type: '弃置物告警',
          level: 'warning',
          area: 'CAM_05',
          time: '16:54:43',
          image: 'https://modao.cc/agent/placeholder.svg'
        }
      ],
      specialAlarms: [
        {
          id: 101,
          type: '候车站台 A 区域入侵告警',
          level: 'error',
          device: 'CAM_032-PTZ',
          time: '2026-03-11 10:14:22',
          image: 'https://modao.cc/agent-py/media/generated_images/2026-03-11/2f416808301a443f8b9e3aea67b97868.jpg'
        },
        {
          id: 102,
          type: '售票大厅人流过载预警',
          level: 'warning',
          threshold: '密度阈值: >85% (探测 92%)',
          time: '2026-03-11 10:12:05',
          image: 'https://modao.cc/agent-py/media/generated_images/2026-03-11/2f416808301a443f8b9e3aea67b97868.jpg'
        }
      ]
    })
  }
});
</script>

<style scoped>
</style>