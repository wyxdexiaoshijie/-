#!/bin/bash

# 内网域名配置脚本

echo "🌐 星空梦境应用 - 内网域名配置"
echo "================================"

# 获取本机IP地址
LOCAL_IP=$(ifconfig | grep -E "inet.*broadcast" | awk '{print $2}' | head -1)
DOMAIN_NAME="starry-dream.local"
PORT=3001

echo "📡 检测到的本机IP: $LOCAL_IP"
echo "🎯 建议的域名: $DOMAIN_NAME"
echo "🔌 服务端口: $PORT"

echo ""
echo "📋 配置选项:"
echo "1. 配置本机hosts文件 (推荐用于测试)"
echo "2. 生成Nginx配置文件"
echo "3. 生成Apache配置文件"
echo "4. 显示DNS配置说明"

echo ""
echo "🔧 方法1: 配置hosts文件"
echo "在 /etc/hosts 文件中添加以下行:"
echo "$LOCAL_IP    $DOMAIN_NAME"
echo ""
echo "命令: sudo echo '$LOCAL_IP    $DOMAIN_NAME' >> /etc/hosts"

echo ""
echo "🔧 方法2: Nginx反向代理配置"
echo "创建文件: /etc/nginx/sites-available/starry-dream"
cat << 'EOF'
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
EOF

echo ""
echo "然后执行:"
echo "sudo ln -s /etc/nginx/sites-available/starry-dream /etc/nginx/sites-enabled/"
echo "sudo nginx -t"
echo "sudo systemctl reload nginx"

echo ""
echo "🔧 方法3: Apache反向代理配置"
echo "创建文件: /etc/apache2/sites-available/starry-dream.conf"
cat << 'EOF'
<VirtualHost *:80>
    ServerName starry-dream.local

    ProxyPreserveHost On
    ProxyRequests Off
    ProxyPass / http://localhost:3001/
    ProxyPassReverse / http://localhost:3001/

    ErrorLog ${APACHE_LOG_DIR}/starry-dream_error.log
    CustomLog ${APACHE_LOG_DIR}/starry-dream_access.log combined
</VirtualHost>
EOF

echo ""
echo "然后执行:"
echo "sudo a2enmod proxy"
echo "sudo a2enmod proxy_http"
echo "sudo a2ensite starry-dream.conf"
echo "sudo systemctl reload apache2"

echo ""
echo "🔧 方法4: 内网DNS配置"
echo "如果您有内网DNS服务器，请添加A记录:"
echo "记录类型: A"
echo "主机名: starry-dream"
echo "IP地址: $LOCAL_IP"
echo "TTL: 300"

echo ""
echo "🚀 配置完成后，您可以通过以下地址访问:"
echo "http://$DOMAIN_NAME"
echo ""
echo "🔍 测试连接:"
echo "curl -I http://$DOMAIN_NAME"
echo "ping $DOMAIN_NAME"

echo ""
echo "⚠️  注意事项:"
echo "1. 确保防火墙允许端口80和3001的访问"
echo "2. 如果使用反向代理，确保相关服务已安装并运行"
echo "3. 内网其他设备需要相同的域名解析配置"
echo "4. 建议在路由器或DNS服务器上统一配置域名解析"
