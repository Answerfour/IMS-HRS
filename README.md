# IMS-HRS-Frondend-Client-Dev

<br />

<br />

## 项目技术栈和组件版本

### 核心框架

- **Vue 3** - v3.5.13（前端框架）

### 构建工具

- **Vite** - v6.3.5（构建和开发服务器）
- **@vitejs/plugin-vue** - v5.2.3（Vite 的 Vue 插件）

### 样式

- **Tailwind CSS** - v4.2.1（实用优先的 CSS 框架）
- **@tailwindcss/postcss** - v4.2.2（Tailwind CSS 的 PostCSS 插件）
- **PostCSS** - v8.5.8（CSS 处理工具）
- **Autoprefixer** - v10.4.27（自动添加浏览器前缀）

### 功能组件

- **@iconify/vue** - v5.0.0（图标库）
- **ECharts** - v6.0.0（数据可视化图表库）
- **flv.js** - v1.6.2（FLV 视频播放器）

### 组件结构

- **VideoPlayer** - 视频播放组件（支持 FLV 格式）
- **MonitorGrid** - 监控网格布局
- **TrendChart** - 趋势图表
- **DeviceStatus** - 设备状态展示
- **AlarmList** - 告警列表
- **OperationNav** - 操作导航
- **TodayStats** - 今日统计
- **HeaderBar** - 头部导航栏
- **EmployeeManual** - 员工手册

### 部署相关

- 项目已配置为离线使用，所有依赖均已本地打包
- 可通过 nginx 部署 `dist` 目录

### 技术特点

- 使用 Vue 3 Composition API
- 响应式设计
- 玻璃态 UI 风格
- 实时数据更新
- 离线可用性

<br />

## Frontend

&#x20;

test whether can concnect `http://192.168.137.5:8080/live/cam1.live.flv`

```
ffmpeg -t 3 -i "http://192.168.137.5:8080/live/cam1.live.flv" -f null -

```

```
curl -I -H "Origin: http://localhost:5174" http://192.168.137.5:8080/live/cam1.live.flv

```

flv.js 或者 mpegts.js

<br />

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
  "code": 200,  
  "data": [  
    {  
      "cameraId": 1,  
      "cameraName": "进站大厅摄像头",  
      "status": "online",  
      "playUrl": "http://192.168.137.5:8080/live/cam1.live.flv"  
    },  
    {  
      "cameraId": 1,  
      "cameraName": "站台监控摄像头",  
      "status": "online",  
      "playUrl": "http://192.168.137.5:8080/live/cam2.live.flv"  
    }  
  ],  
  "message": "success"  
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

