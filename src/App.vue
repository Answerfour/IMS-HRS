<template>
  <div class="bg-gradient min-h-screen font-sans overflow-hidden">
    <!-- 顶部标题栏 -->
    <HeaderBar :config="config.header" @show-manual="showManual = true" />
    
    <!-- 主容器 -->
    <main class="flex flex-col md:flex-row gap-4 p-4 h-[calc(100vh-64px)] overflow-hidden">
      <!-- 左侧：统计与趋势 -->
      <section class="w-full md:w-1/4 flex flex-col gap-4 flex-shrink-0">
        <TodayStats :config="config.stats" />
        <TrendChart :config="config.charts.trend" />
        <DeviceStatus :config="config.charts.device" />
      </section>
      
      <!-- 中间：监控网格 -->
      <section class="w-full md:w-2/4 flex flex-col gap-4 flex-grow">
        <MonitorGrid :config="config.monitor" />
      </section>
      
      <!-- 右侧：报警列表与功能 -->
      <section class="w-full md:w-1/4 flex flex-col gap-4 flex-shrink-0">
        <AlarmList :config="config.alarm" />
        <OperationNav :config="config.operations" />
      </section>
    </main>
    
    <!-- 员工注意手册组件 -->
    <EmployeeManual :show="showManual" @close="showManual = false" />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import HeaderBar from './components/HeaderBar/HeaderBar.vue';
import TodayStats from './components/TodayStats.vue';
import TrendChart from './components/TrendChart.vue';
import DeviceStatus from './components/DeviceStatus.vue';
import MonitorGrid from './components/MonitorGrid/MonitorGrid.vue';
import AlarmList from './components/AlarmList.vue';
import OperationNav from './components/OperationNav.vue';
import EmployeeManual from './components/HeaderBar/EmployeeManual.vue';

// 员工注意手册弹窗状态
const showManual = ref(false);

// 从API获取所有报警信息并更新今日告警总数
async function fetchAllAlarms() {
  try {
    console.log('开始获取所有报警信息...');
    console.log('API地址:', 'http://192.168.137.5:8896/api/alarm/all');
    
    // 调用API（使用相对路径，通过Vite代理转发）
    const response = await fetch('/api/alarm/all');
    
    console.log('API响应状态:', response.status);
    
    if (!response.ok) {
      throw new Error(`网络响应错误: ${response.status}`);
    }
    
    const data = await response.json();
    console.log('API返回数据:', data);
    
    // 解析数据并更新今日告警总数
    if (data.code === 200 && data.data) {
      const totalAlarms = data.data.total || 0;
      console.log('报警信息总数:', totalAlarms);
      
      // 更新今日告警总数
      const todayAlarmItem = config.value.stats.items.find(item => item.label === '今日告警总数');
      if (todayAlarmItem) {
        todayAlarmItem.value = totalAlarms.toLocaleString();
        console.log('已更新今日告警总数:', todayAlarmItem.value);
      }
    } else {
      console.error('API返回数据格式错误:', data);
    }
  } catch (errorObj) {
    console.error('获取所有报警信息失败:', errorObj);
  }
}

// 组件挂载时获取所有报警信息
onMounted(() => {
  console.log('App组件挂载，调用fetchAllAlarms函数');
  fetchAllAlarms();
  
  // 每30秒自动刷新数据
  setInterval(() => {
    console.log('定时器触发，调用fetchAllAlarms函数');
    fetchAllAlarms();
  }, 30000);
});

// 配置对象，可用于配置所有页面元素
const config = ref({
  header: {
    title: '智慧高铁站监控系统',
    systemStatus: '系统运行正常: 8天'
  },
  stats: {
    title: '今日检测数据统计',
    items: [
      { label: '今日告警总数', value: '5,842', color: '#6366f1' },
      { label: '区域入侵检测', value: '5,790', color: '#10b981' },
      { label: '进站X人流密度', value: '52', color: '#ef4444' },
      { label: '出站X人流密度', value: '99.4%', color: '#f59e0b' }
    ]
  },
  charts: {
    trend: {
      title: '7日告警数量趋势',
      data: {
        dates: ['03-05', '03-06', '03-07', '03-08', '03-09', '03-10', '03-11'],
        values: [1200, 3100, 2500, 4800, 4200, 5100, 5842]
      }
    },
    device: {
      title: '设备点状态',
      data: [
        { value: 92, name: '在线', color: '#6366f1' },
        { value: 5, name: '连接中断', color: '#64748b' },
        { value: 3, name: '硬件故障', color: '#ef4444' }
      ],
      status: {
        offline: 0,
        fullLoad: 2
      }
    }
  },
  monitor: {
    title: '全站实时视频监控网格',
    encoding: 'H.265+ 编码',
    gridSize: 4,
    cameras: [
      {
        id: 1,
        name: 'CAM_01 进站大厅 A',
        status: 'recording',
        stream: '/live/cam1.live.flv',
        image: 'https://modao.cc/agent-py/media/generated_images/2026-03-11/32be959368a94e12a96f1f82bde661d5.jpg',
      },
      {
        id: 2,
        name: 'CAM_02 北候车厅 2F',
        status: 'recording',
        stream: '/live/cam2.live.flv',
        image: 'https://modao.cc/agent-py/media/generated_images/2026-03-11/007de72671174ba08a50a3e95d913e0a.jpg',
      },
      {
        id: 3,
        name: 'CAM_03 3号月台-地磁端',
        status: 'normal',
        image: 'https://modao.cc/agent-py/media/generated_images/2026-03-11/b869bc5d045c4b1198492e07670dd51a.jpg'
      },
      {
        id: 4,
        name: 'CAM_04 4号月台-进站向',
        status: 'normal',
        image: 'https://modao.cc/agent-py/media/generated_images/2026-03-11/d29de83f31844cbe8db66a5d835251a1.jpg'
      }
    ]
  },
  alarm: {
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
  },
  operations: {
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
  }
});
</script>

<style scoped>
</style>