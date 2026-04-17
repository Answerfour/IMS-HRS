<template>
  <div class="glass-card p-4">
    <div class="section-title">
      <Icon icon="material-symbols:folder-managed-rounded" class="text-cyan-400" />
      <span>{{ config.title }}</span>
    </div>
    <div class="grid grid-cols-2 gap-4">
      <a 
        v-for="item in config.items" 
        :key="item.id" 
        :href="item.link" 
        class="flex flex-col items-center justify-center p-4 bg-slate-800/30 border border-cyan-500/20 rounded hover:bg-cyan-900/30 transition-all hover:border-cyan-400 group"
        @click.prevent="handleItemClick(item)"
      >
        <Icon :icon="item.icon" class="text-xl text-cyan-400 group-hover:scale-110 transition" />
        <span class="text-[10px] mt-2 text-center">{{ item.name }}</span>
      </a>
    </div>
  </div>
</template>

<script setup>
import { Icon } from '@iconify/vue/dist/offline';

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
          name: '待测试',
          icon: 'material-symbols:psychology-rounded',
          link: '#'
        },
        {
          id: 4,
          name: '系统配置',
          icon: 'material-symbols:settings-applications-rounded',
          link: '#'
        }
      ]
    })
  }
});

// 处理项目点击事件
function handleItemClick(item) {
  if (item.name === '下载历史告警记录') {
    downloadAlarmAll();
  }else if(item.name==='下载今日告警记录'){
    downloadAlarmToday();
  }
}

// 下载报警数据
async function downloadAlarmAll() {
  try {
    // 发送请求到后端API获取JSON数据
    const response = await fetch('/api/alarm/all');
    
    if (!response.ok) {
      throw new Error(`网络响应错误: ${response.status}`);
    }
    
    const data = await response.json();
    
    // 检查数据格式
    if (data.code === 200 && Array.isArray(data.data)) {
      const alarms = data.data;
      
      // CSV表头
      const headers = ['ID', 'Camera ID', 'Camera Name', 'Alarm Time', 'Photo URL', 'Video URL', 'Target Count', 'Duration', 'Create Time'];
      
      // 转换数据行
      const rows = alarms.map(alarm => [
        alarm.id || '',
        alarm.cameraId || '',
        alarm.cameraName || '',
        alarm.alarmTime || '',
        alarm.photoUrl || '',
        alarm.videoUrl || '',
        alarm.targetCount || '',
        alarm.duration || '',
        alarm.createTime || ''
      ]);
      
      // 组合CSV内容
      const csvContent = [
        headers.join(','),
        ...rows.map(row => row.join(','))
      ].join('\n');
      
      // 创建Blob并下载
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `alarm_data_${new Date().toISOString().slice(0,10)}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      
      console.log('报警数据下载成功');
    } else {
      throw new Error('数据格式错误');
    }
  } catch (error) {
    console.error('下载报警数据失败:', error);
    alert(`下载失败: ${error.message}`);
  }
}


// 下载今日告警数据
async function downloadAlarmToday() {
  try {
    // 发送请求到后端API获取JSON数据
    const response = await fetch('/api/alarm/today');

    if (!response.ok) {
      throw new Error(`网络响应错误: ${response.status}`);
    }

    const data = await response.json();

    // 检查数据格式
    if (data.code === 200 && Array.isArray(data.data)) {
      const alarms = data.data;

      // CSV表头
      const headers = ['ID', 'Camera ID', 'Camera Name', 'Alarm Time', 'Photo URL', 'Video URL', 'Target Count', 'Duration', 'Create Time'];

      // 转换数据行
      const rows = alarms.map(alarm => [
        alarm.id || '',
        alarm.cameraId || '',
        alarm.cameraName || '',
        alarm.alarmTime || '',
        alarm.photoUrl || '',
        alarm.videoUrl || '',
        alarm.targetCount || '',
        alarm.duration || '',
        alarm.createTime || ''
      ]);

      // 组合CSV内容
      const csvContent = [
        headers.join(','),
        ...rows.map(row => row.join(','))
      ].join('\n');

      // 创建Blob并下载
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `alarm_data_${new Date().toISOString().slice(0,10)}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);

      console.log('报警数据下载成功');
    } else {
      throw new Error('数据格式错误');
    }
  } catch (error) {
    console.error('下载报警数据失败:', error);
    alert(`下载失败: ${error.message}`);
  }
}

</script>

<style scoped>
</style>