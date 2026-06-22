<template>
  <div class="bg-gradient min-h-screen font-sans overflow-hidden">
    <HeaderBar :config="config.header" @show-manual="showManual = true" /><!--顶部标题栏 -->
    <main class="flex flex-col md:flex-row gap-4 p-4 h-[calc(100vh-64px)] overflow-hidden"><!--主容器 -->
      <section class="w-full md:w-1/5 flex flex-col gap-4 flex-shrink-0"><!--左侧：统计与趋势-->
        <TodayStats :config="config.stats.alarmsall" />
        <TrendChart :config="config.trend" />
        <DeviceStatus :config="config.device" />
      </section>
      <section class="w-full md:w-2/5 flex flex-col gap-4 flex-grow"><!--中间：监控网格-->
<!--        <MonitorGrid :config="config.monitor" />-->
        <!-- 中间：监控网格 - 限制高度，超出滚动 -->
        <div class="flex-1 min-h-0 overflow-auto">
          <MonitorGrid :config="config.monitor" />
        </div>
        <OperationNav :config="config.operations" />
      </section>



      <section class="w-full md:w-1/5 flex flex-col gap-4 flex-shrink-0"><!--右侧：报警列表与功能-->
        <AlarmList :config="config.alarmlist" />

      </section>
    </main>
    <EmployeeManual :open="showManual" @close="showManual = false" /><!--员工注意手册组件-->
  </div>
</template>
// son :father 组件关系

<script setup>
import { ref } from 'vue';
import HeaderBar from './components/HeaderBar/HeaderBar.vue';
import EmployeeManual from './components/HeaderBar/EmployeeManual.vue';
import TodayStats from './components/Left1-TodayStats/TodayStats.vue';
import TrendChart from './components/Left2-TrendChart/TrendChart.vue';
import DeviceStatus from './components/Left3-DeviceStatus/DeviceStatus.vue';
import MonitorGrid from './components/Center/MonitorGrid.vue';
import AlarmList from './components/Right1-AlarmList/AlarmList.vue';
import OperationNav from './components/Right2-OperationNav/OperationNav.vue';

// 员工注意手册弹窗状态
const showManual = ref(false);

// 配置对象，可用于配置所有页面元素
const config = ref({
  header: {
    title: '智慧高铁站监控系统',
    systemStatus: '系统运行正常: 8天'
  },
  stats: {
    alarmsall: {
      title: '今日检测情况数据统计',
      items: [
        { label: '全部告警数', value: '0', color: '#6366f1' },
        { label: '今日告警数', value: '0', color: '#10b981' },
        { label: '进站人流密度', value: '0', color: '#ef4444' },
        { label: '出站人流密度', value: '0', color: '#f59e0b' }
      ]
    }
  },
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
      { value: 100, name: '在线', color: '#6366f1' },
      { value: 0, name: '连接中断', color: '#64748b' },
      { value: 0, name: '硬件故障', color: '#ef4444' }
    ],
    status: {
      offline: 0,
      fullLoad: 0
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
  alarmlist: {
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
    title: '智能运维功能',
    items: [
      {
        id: 1,
        name: '下载全部告警记录',
        icon: 'material-symbols:history-rounded',
        link: '#'
      },
      {
        id: 2,
        name: '下载今日告警记录',
        icon: 'material-symbols:history-rounded',
        link: '#'
      },
      {
        id: 3,
        name: '功能3',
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