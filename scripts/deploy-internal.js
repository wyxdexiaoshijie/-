#!/usr/bin/env node

/**
 * 内网部署脚本
 */

import { exec } from 'child_process';
import { promisify } from 'util';
import os from 'os';

const execAsync = promisify(exec);

async function getNetworkInfo() {
  const interfaces = os.networkInterfaces();
  const networkInfo = [];

  for (const [name, nets] of Object.entries(interfaces)) {
    if (nets) {
      for (const net of nets) {
        // 跳过内部回环地址和IPv6地址
        if (!net.internal && net.family === 'IPv4') {
          networkInfo.push({
            interface: name,
            address: net.address,
            netmask: net.netmask
          });
        }
      }
    }
  }

  return networkInfo;
}

async function deployToInternal() {
  console.log('🚀 开始内网部署配置...\n');

  try {
    // 1. 构建项目
    console.log('📦 构建项目...');
    await execAsync('npm run build');
    console.log('✅ 项目构建完成\n');

    // 2. 获取网络信息
    console.log('🌐 获取网络信息...');
    const networkInfo = await getNetworkInfo();

    if (networkInfo.length === 0) {
      console.log('❌ 未找到可用的网络接口');
      return;
    }

    console.log('📡 可用的网络接口:');
    networkInfo.forEach((info, index) => {
      console.log(`   ${index + 1}. ${info.interface}: ${info.address}`);
    });

    // 3. 显示访问信息
    const port = process.env.PORT || 3001;
    console.log('\n🎯 内网访问地址:');
    networkInfo.forEach(info => {
      console.log(`   http://${info.address}:${port}`);
    });

    // 4. 显示部署说明
    console.log('\n📋 部署说明:');
    console.log('1. 确保防火墙允许端口 ' + port + ' 的访问');
    console.log('2. 如需域名访问，请配置内网DNS或hosts文件');
    console.log('3. 建议使用反向代理(如Nginx)配置域名');
    console.log('4. 确保MongoDB服务正在运行');

    // 5. 生成Nginx配置示例
    console.log('\n📄 Nginx配置示例:');
    console.log('```nginx');
    console.log('server {');
    console.log('    listen 80;');
    console.log('    server_name your-domain.local;  # 替换为您的内网域名');
    console.log('');
    console.log('    location / {');
    console.log(`        proxy_pass http://localhost:${port};`);
    console.log('        proxy_http_version 1.1;');
    console.log('        proxy_set_header Upgrade $http_upgrade;');
    console.log('        proxy_set_header Connection \'upgrade\';');
    console.log('        proxy_set_header Host $host;');
    console.log('        proxy_set_header X-Real-IP $remote_addr;');
    console.log('        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;');
    console.log('        proxy_set_header X-Forwarded-Proto $scheme;');
    console.log('        proxy_cache_bypass $http_upgrade;');
    console.log('    }');
    console.log('}');
    console.log('```');

    // 6. 生成systemd服务文件
    console.log('\n📄 Systemd服务文件示例 (/etc/systemd/system/starry-dream.service):');
    console.log('```ini');
    console.log('[Unit]');
    console.log('Description=Starry Dream App');
    console.log('After=network.target');
    console.log('');
    console.log('[Service]');
    console.log('Type=simple');
    console.log('User=www-data');
    console.log('WorkingDirectory=' + process.cwd());
    console.log('ExecStart=/usr/bin/node server/index.js');
    console.log('Restart=on-failure');
    console.log('Environment=NODE_ENV=production');
    console.log('Environment=PORT=' + port);
    console.log('Environment=MONGODB_URI=mongodb://localhost:27017/starry-dream-app');
    console.log('');
    console.log('[Install]');
    console.log('WantedBy=multi-user.target');
    console.log('```');

    console.log('\n✅ 内网部署配置完成！');
    console.log('\n🔧 下一步操作:');
    console.log('1. 重启服务器以应用新的网络配置');
    console.log('2. 配置防火墙规则');
    console.log('3. 设置域名解析或反向代理');
    console.log('4. 测试内网访问');

  } catch (error) {
    console.error('❌ 部署失败:', error.message);
    process.exit(1);
  }
}

// 执行部署
deployToInternal();
