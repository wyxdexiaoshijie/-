# 星空梦境应用 - 内网部署指南

## 概述

本指南将帮助您将星空梦境应用部署到内网环境，让内网用户可以通过域名访问。

## 部署方式

### 方式一：Docker 部署（推荐）

#### 1. 安装 Docker 和 Docker Compose

```bash
# Ubuntu/Debian
sudo apt update
sudo apt install docker.io docker-compose

# CentOS/RHEL
sudo yum install docker docker-compose

# 启动 Docker 服务
sudo systemctl start docker
sudo systemctl enable docker
```

#### 2. 部署应用

```bash
# 克隆或复制项目到服务器
cd /path/to/starry-dream-app

# 构建并启动服务
sudo docker-compose up -d

# 查看服务状态
sudo docker-compose ps

# 查看日志
sudo docker-compose logs -f
```

#### 3. 配置域名解析

选择以下任一方式：

**方式 A: 修改 hosts 文件（适用于少量客户端）**
```bash
# 在每台客户端机器上执行
echo "服务器IP地址    starry-dream.local" | sudo tee -a /etc/hosts
```

**方式 B: 配置内网 DNS（推荐）**
在您的内网 DNS 服务器上添加 A 记录：
- 主机名: starry-dream
- 域名: starry-dream.local
- IP 地址: 服务器IP地址

### 方式二：传统部署

#### 1. 环境准备

```bash
# 安装 Node.js 18+
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# 安装 MongoDB
sudo apt-get install -y mongodb

# 安装 Nginx
sudo apt-get install -y nginx
```

#### 2. 部署应用

```bash
# 克隆项目
git clone <repository-url>
cd starry-dream-app

# 安装依赖
npm install

# 构建项目
npm run build

# 配置环境变量
cp .env.local.example .env.local
# 编辑 .env.local 文件，设置正确的 MongoDB 连接字符串

# 启动应用
npm run start
```

#### 3. 配置 Nginx 反向代理

```bash
# 创建 Nginx 配置文件
sudo nano /etc/nginx/sites-available/starry-dream

# 复制以下内容到文件中：
server {
    listen 80;
    server_name starry-dream.local;

    location / {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}

# 启用站点
sudo ln -s /etc/nginx/sites-available/starry-dream /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

#### 4. 配置系统服务

```bash
# 创建 systemd 服务文件
sudo nano /etc/systemd/system/starry-dream.service

# 复制以下内容：
[Unit]
Description=Starry Dream App
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/path/to/starry-dream-app
ExecStart=/usr/bin/node server/index.js
Restart=on-failure
Environment=NODE_ENV=production
Environment=PORT=3001
Environment=MONGODB_URI=mongodb://localhost:27017/starry-dream-app

[Install]
WantedBy=multi-user.target

# 启动服务
sudo systemctl daemon-reload
sudo systemctl enable starry-dream
sudo systemctl start starry-dream
```

## 网络配置

### 防火墙设置

```bash
# Ubuntu/Debian (ufw)
sudo ufw allow 80/tcp
sudo ufw allow 3001/tcp

# CentOS/RHEL (firewalld)
sudo firewall-cmd --permanent --add-port=80/tcp
sudo firewall-cmd --permanent --add-port=3001/tcp
sudo firewall-cmd --reload
```

### 端口说明

- **80**: HTTP 访问端口（通过域名访问）
- **3001**: 应用直接访问端口
- **27017**: MongoDB 数据库端口（仅内部访问）

## 域名配置

### 内网 DNS 配置

如果您有内网 DNS 服务器，请添加以下记录：

```
类型: A
主机名: starry-dream
域名: starry-dream.local
IP 地址: [服务器IP地址]
TTL: 300
```

### 路由器配置

某些路由器支持本地 DNS 配置，可以在路由器管理界面添加：

```
主机名: starry-dream.local
IP 地址: [服务器IP地址]
```

## 测试部署

### 1. 健康检查

```bash
# 检查应用状态
curl -I http://服务器IP:3001/api/health

# 检查域名解析
ping starry-dream.local

# 检查 HTTP 访问
curl -I http://starry-dream.local
```

### 2. 功能测试

1. 打开浏览器访问 `http://starry-dream.local`
2. 检查页面是否正常加载
3. 测试各项功能是否正常工作

## 监控和维护

### 日志查看

```bash
# Docker 部署
sudo docker-compose logs -f app

# 传统部署
sudo journalctl -u starry-dream -f
```

### 备份数据库

```bash
# Docker 部署
sudo docker-compose exec mongodb mongodump --out /backup

# 传统部署
mongodump --db starry-dream-app --out /backup
```

### 更新应用

```bash
# Docker 部署
sudo docker-compose down
sudo docker-compose build --no-cache
sudo docker-compose up -d

# 传统部署
git pull
npm install
npm run build
sudo systemctl restart starry-dream
```

## 故障排除

### 常见问题

1. **无法访问域名**
   - 检查 DNS 配置或 hosts 文件
   - 确认防火墙设置
   - 检查 Nginx 配置

2. **应用无法启动**
   - 检查 MongoDB 连接
   - 查看应用日志
   - 确认端口未被占用

3. **页面加载缓慢**
   - 检查网络连接
   - 优化 Nginx 配置
   - 检查服务器资源使用情况

### 联系支持

如果遇到问题，请提供以下信息：
- 部署方式（Docker 或传统）
- 错误日志
- 系统环境信息
- 网络配置详情

## 安全建议

1. 定期更新系统和依赖包
2. 配置 HTTPS（如果需要）
3. 限制数据库访问权限
4. 定期备份数据
5. 监控系统资源使用情况

---

**部署完成后，您的星空梦境应用将可以通过 `http://starry-dream.local` 在内网访问！**
