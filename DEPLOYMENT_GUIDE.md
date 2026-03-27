# 离线部署指南

## 前置准备

### 1. 打包项目
在有网络的电脑上执行以下命令打包项目：

```bash
npm run build
```

这会生成一个 `dist` 目录，包含所有需要部署的文件。

### 2. 检查外部资源
确保以下外部资源已本地化：
- ✅ 所有CDN依赖已改为npm依赖
- ✅ 外部图片已替换为本地占位图
- ✅ 所有资源路径正确

## 离线部署步骤

### 第一步：准备nginx服务器

在离线电脑上安装nginx：
- Windows：下载nginx for Windows并解压
- Linux：使用包管理器安装 `sudo apt install nginx` 或 `sudo yum install nginx`

### 第二步：配置nginx

将 `dist` 目录内容复制到nginx的 `html` 目录，或创建一个新的配置文件。

#### 配置示例（nginx.conf）：

```nginx
server {
    listen 80;
    server_name localhost;
    root /path/to/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # API代理配置（根据实际情况修改）
    location /api/ {
        proxy_pass http://your-backend-server:8896/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location /live/ {
        proxy_pass http://your-stream-server:8080/;
        proxy_set_header Host $host;
    }
}
```

### 第三步：配置后端服务器地址

如果需要在离线环境中连接后端服务器，需要修改以下文件中的地址：

1. **vite.config.js**（如果是开发环境）
2. 或者直接在nginx配置中修改代理地址

### 第四步：启动nginx

```bash
# Windows
start nginx

# Linux
sudo systemctl start nginx
# 或
sudo nginx
```

### 第五步：访问应用

在浏览器中打开：`http://localhost` 或配置的服务器地址

## 注意事项

### 1. 后端服务
确保离线环境中有相应的后端服务运行：
- API服务（默认端口：8896）
- 视频流服务（默认端口：8080）

### 2. 图片资源
当前使用的是简单的占位图。如果需要使用实际图片：
1. 在有网络的电脑上下载图片
2. 放到 `public/images/` 目录
3. 修改代码中的图片路径引用

### 3. 视频流
确保视频流服务在离线环境中可用，或使用本地视频文件进行测试。

### 4. 浏览器兼容性
- 推荐使用Chrome或Edge浏览器
- 确保浏览器支持视频播放功能

## 故障排除

### 问题：页面空白
- 检查nginx是否正常运行
- 检查dist目录路径是否正确
- 查看浏览器控制台错误

### 问题：API请求失败
- 检查后端服务是否运行
- 检查nginx代理配置是否正确
- 检查防火墙设置

### 问题：视频无法播放
- 检查视频流服务是否运行
- 检查视频流地址是否正确
- 检查浏览器是否支持相应的视频格式

## 重新打包

如果需要修改代码后重新部署：

1. 在有网络的电脑上修改代码
2. 运行 `npm run build` 重新打包
3. 将新的dist目录复制到离线电脑
4. 重启nginx服务
