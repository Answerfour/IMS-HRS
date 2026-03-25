# Vue 3 + Vite

This template should help get you started developing with Vue 3 in Vite. The template uses Vue 3 `<script setup>` SFCs, check out the [script setup docs](https://v3.vuejs.org/api/sfc-script-setup.html#sfc-script-setup) to learn more.

Learn more about IDE Support for Vue in the [Vue Docs Scaling up Guide](https://vuejs.org/guide/scaling-up/tooling.html#ide-support).

### Frontend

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

### Backend

依赖管理：Maven

- 数据库：MySQL5.7+ 

- 缓存：Redis

\#### 后端\
- 基础框架：Spring Boot 2.2.5.RELEASE\
- 持久层框架：Mybatis-plus 3.4.1\
- 安全框架：Apache Shiro 1.7.0，Jwt 3.11.0\
- 数据库连接池：阿里巴巴Druid 1.1.22\
- 缓存框架：redis\
- 日志打印：logback\
- 消息队列：rabbitMq\
- 定时执行框架: xxl-job\
- 其他：fastjson,Swagger-ui ,easyExcel,lombok,hutool等。
