# IMS-Web
<br />

### 🛠️ Project Tech Stack & Component Versions

#### Core Framework
- **Vue 3** - v3.5.13 (Frontend framework)

#### Build Tools
- **Vite** - v6.3.5 (Build tool and dev server)
- **@vitejs/plugin-vue** - v5.2.3 (Vite plugin for Vue)

#### Styling
- **Tailwind CSS** - v4.2.1 (Utility-first CSS framework)
- **@tailwindcss/postcss** - v4.2.2 (PostCSS plugin for Tailwind CSS)
- **PostCSS** - v8.5.8 (CSS processing tool)
- **Autoprefixer** - v10.4.27 (Automatic vendor prefixing)

#### Functional Components
- **@iconify/vue** - v5.0.0 (Icon library)
- **ECharts** - v6.0.0 (Data visualization charting library)
- **flv.js** - v1.6.2 (FLV video player)

#### Deployment Related
- The project is configured for **offline use**; all dependencies have been locally packaged.
- Can be deployed via **nginx** by serving the `dist` directory.

# API and test command

&#x20;

<br />

```
ffmpeg -t 3 -i "http://192.168.137.5:8080/live/cam1.live.flv" -f null -

```

```
curl -I -H "Origin: http://localhost:5174" http://192.168.137.5:8080/live/cam1.live.flv

```

flv.js 或者 mpegts.js

<br />


```
GET http://192.168.137.5:8896/api/alarm/list 
{
  "code": 200,  
  "data": {  
    "total": 8,  
    "records": [  
      {  
        "id": 1,  
        "cameraId": 0,  
        "cameraName": "Camera 1",  
        "alarmTime": "2026-03-17T09:58:29.000+0000",  
        "photoUrl": "http://192.168.64.1:9000/alarms/alarm_20260317_094403.jpg",  
        "videoUrl": "http://192.168.64.1:9000/alarms/alarm_20260317_094403.mp4",  
        "targetCount": 0,  
        "duration": 2.330340623855591,  
        "boxesJson": "[]",  
        "createTime": "2026-03-16T18:33:01.000+0000"  
      },  
      {  
        "id": 2,  
        "cameraId": 0,  
        "cameraName": "Camera 1",  
        "alarmTime": "2026-03-17T09:47:54.000+0000",  
        "photoUrl": "http://192.168.64.1:9000/alarms/alarm_20260317_094040.jpg",  
        "videoUrl": "http://192.168.64.1:9000/alarms/alarm_20260317_094040.mp4",  
        "targetCount": 0,  
        "duration": 2.452383279800415,  
        "boxesJson": "[]",  
        "createTime": "2026-03-16T18:33:01.000+0000"  
      },  
      {  
        "id": 3,  
        "cameraId": 0,  
        "cameraName": "Camera 1",  
        "alarmTime": "2026-03-17T09:37:43.000+0000",  
        "photoUrl": "http://192.168.64.1:9000/alarms/alarm_20260317_092327.jpg",  
        "videoUrl": "http://192.168.64.1:9000/alarms/alarm_20260317_092327.mp4",  
        "targetCount": 0,  
        "duration": 2.3435676097869873,  
        "boxesJson": "[]",  
        "createTime": "2026-03-16T18:33:02.000+0000"  
      }
}

```

```
GET http://192.168.137.5:8896/api/camera/live/list
{
  "code": 200,
  "data": [
    {
      "cameraId": 1,
      "cameraName": "进站口检测",
      "status": "online",
      "playUrl": "http://192.168.137.5:8080/live/cam1.live.flv",
      "width": 1280,
      "height": 720
    },
    {
      "cameraId": 2,
      "cameraName": "大厅全景",
      "status": "online",
      "playUrl": "http://192.168.137.5:8080/live/cam2.live.flv",
      "width": 1280,
      "height": 720
    }
  ],
  "message": "success"
}
```

<br />

<br />

```
POST http://192.168.137.5:8896/api/alarm/config/regions/{cameraId}
{  
  "name": "前门核心检测区",           // 区域名称（必填）  
  "region_type": "detection",       // 区域类型，固定传 "detection" 即可  
  "description": "监控大屏动态下发", // 描述信息（选填）  
  "points": [                       // 坐标点集合（必填，必须是多边形按顺序连线的顶点！）  
    [100, 200],  
    [500, 200],  
    [500, 340],  
    [100, 340]  
  ]  
}

```

```
192.168.137.5:8896/api/alarm/all
```

<br />

<br />

# Vue Grammer

## App.vue

###### <template>

```vue
<div class="bg-gradient min-h-screen font-sans overflow-hidden">
```

- `bg-gradient`：渐变背景（科技感大屏常用）&#x20;
- `min-h-screen`：最小高度占满屏幕
- `overflow-hidden`：禁止滚动（大屏标准）
- `font-sans`：无衬线字体（清晰易读）

```vue
<main class="flex flex-col md:flex-row gap-4 p-4 h-[calc(100vh-64px)] overflow-hidden">
```

- **移动端（<768px）**：`flex-col` → **垂直单列**（上下堆叠）&#x20;
- **桌面端（≥768px）**：`md:flex-row` → **水平三栏**（1:2:1）
- `gap-4`：模块间距（16px）
- `p-4`：内边距
- `h-[calc(100vh-64px)]`：高度 = 全屏 - 顶部栏（64px）
- `overflow-hidden`：内部不滚动

**效果**：

&#x20;

- 电脑：三栏并排（左统计、中监控、右报警）
- 手机：自动变成**上下流式布局**（从上到下：统计 → 监控 → 报警）

```vue
<section class="w-full md:w-1/5 flex flex-col gap-4 flex-shrink-0">
```

`md:w-1/4`：桌面端占 **25%**

&#x20;

- `md:w-2/4`：桌面端占 **50%**（中间主视觉）
- `flex-shrink-0`：禁止压缩（保证宽度稳定）
- `flex-grow`：中间区域自动填充剩余空间

<br />

`:` 是 `v-bind` 缩写，**父组件向子组件传数据Vue.js**

`@` 是 `v-on` 缩写，**监听子组件触发的事件Vue.js**

<br />

### empoloyeemancu

```vue
<div v-if="show" class="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
```

- `v-if="show"`

  → **只有 show 为 true 时，这个弹窗才会出现**
- `fixed inset-0`

  → **全屏覆盖**
- `bg-black/70`

  → 黑色半透明背景（遮罩）
- `z-50`

  → 最高层级，盖住页面所有内容

&#x20;

**作用：点击遮罩不会关闭（这里没写点击事件），只作为背景**

```vue
<div class="glass-card w-full max-w-2xl max-h-[80vh] flex flex-col" :class="{ 'minimized': isMinimized }">
```

白色 / 玻璃质感卡片

&#x20;

- 最大宽度 2xl（电脑上不大不小）
- 最大高度 80vh（不会超出屏幕

<br />

```vue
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
```

<br />

<br />

<br />

<br />

<br />

<br />

<br />

<br />

<br />

<br />

<br />

```
{
  "code": 200,
  "data": [
    {
      "cameraId": 1,
      "cameraName": "进站口检测",
      "status": "online",
      "playUrl": "http://192.168.137.2:8080/index/api/webrtc?app=live&stream=cam1_zlm&type=play",
      "width": 1280,
      "height": 720
    },
    {
      "cameraId": 2,
      "cameraName": "大厅全景",
      "status": "online",
      "playUrl": "http://192.168.137.2:8080/index/api/webrtc?app=live&stream=cam2_zlm&type=play",
      "width": 1280,
      "height": 720
    }
  ],
  "message": "success"
}
```

<br />

