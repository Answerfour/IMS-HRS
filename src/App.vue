<template>
  <div class="bg-gradient min-h-screen font-sans overflow-hidden">
    <!-- 顶部标题栏 -->
    <HeaderBar :config="config.header" />
    
    <!-- 主容器 -->
    <main class="grid grid-cols-12 gap-6 p-6 h-[calc(100vh-64px)]">
      <!-- 左侧：统计与趋势 (3/12) -->
      <section class="col-span-3 flex flex-col gap-6">
        <TodayStats :config="config.stats" />
        <TrendChart :config="config.charts.trend" />
        <DeviceStatus :config="config.charts.device" />
      </section>
      
      <!-- 中间：监控网格 (6/12) -->
      <section class="col-span-6 flex flex-col gap-6">
        <MonitorGrid :config="config.monitor" />
      </section>
      
      <!-- 右侧：报警列表与功能 (3/12) -->
      <section class="col-span-3 flex flex-col gap-6">
        <AlarmList :config="config.alarm" />
        <OperationNav :config="config.operations" />
      </section>
    </main>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import HeaderBar from './components/HeaderBar.vue';
import TodayStats from './components/TodayStats.vue';
import TrendChart from './components/TrendChart.vue';
import DeviceStatus from './components/DeviceStatus.vue';
import MonitorGrid from './components/MonitorGrid.vue';
import AlarmList from './components/AlarmList.vue';
import OperationNav from './components/OperationNav.vue';

// 配置对象，可用于配置所有页面元素
const config = ref({
  header: {
    title: '高铁车站智能监控大屏',
    systemStatus: '系统运行正常: 452天',
    showBackButton: true,
    showFullscreenButton: true
  },
  stats: {
    title: '今日检测数据统计',
    items: [
      { label: '今日告警总数', value: '5,842', color: '#6366f1' },
      { label: '区域入侵检测', value: '5,790', color: '#10b981' },
      { label: '进站X人流密度', value: '52', color: '#ef4444' },
      { label: '出站X人流密度', value: '99.4%', color: '#f59e0b' },
      { label: '行为分析', value: '99.4%', color: '#8b5cf6' }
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
    title: '全站实时视频监控网格 (3×3)',
    encoding: 'H.265+ 编码',
    gridSize: 9,
    cameras: [
      {
        id: 1,
        name: 'CAM_01 进站大厅 A',
        status: 'recording',
        image: 'https://modao.cc/agent-py/media/generated_images/2026-03-11/32be959368a94e12a96f1f82bde661d5.jpg',
        detection: {
          type: 'person',
          confidence: 0.98
        }
      },
      {
        id: 2,
        name: 'CAM_02 北候车厅 2F',
        status: 'alarm',
        image: 'https://modao.cc/agent-py/media/generated_images/2026-03-11/007de72671174ba08a50a3e95d913e0a.jpg',
        detection: {
          type: 'intrusion',
          confidence: 1.0
        }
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
      },
      {
        id: 5,
        name: 'CAM_05 地铁换乘通道 B1',
        status: 'normal',
        image: 'https://modao.cc/agent-py/media/generated_images/2026-03-11/a28bdb08a9884c8b83311e701293d84e.jpg'
      },
      {
        id: 6,
        name: 'CAM_06 商务候车厅',
        status: 'normal',
        image: 'https://modao.cc/agent-py/media/generated_images/2026-03-11/7d8dc3106c474e33879649227a4d9a25.jpg'
      },
      {
        id: 7,
        name: 'CAM_07 餐饮区明厨亮灶',
        status: 'normal',
        image: 'https://modao.cc/agent-py/media/generated_images/2026-03-11/d160d15568a44b999041d56c668fa871.jpg'
      },
      {
        id: 8,
        name: 'CAM_08',
        status: 'offline',
        error: 'ERROR_CODE_404'
      },
      {
        id: 9,
        name: 'CAM_09 售票处东厅',
        status: 'normal',
        image: 'https://modao.cc/agent-py/media/generated_images/2026-03-11/0ec445e031ff489b859e440782f50047.jpg'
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