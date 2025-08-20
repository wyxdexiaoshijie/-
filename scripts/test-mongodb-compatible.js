// 兼容 Node.js 14 的 MongoDB 测试脚本
const mongoose = require('mongoose');

// MongoDB 连接配置
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/starry-dream-app';

async function testMongoDBConnection() {
  console.log('🔄 正在测试 MongoDB 连接...');
  console.log('连接地址:', MONGODB_URI);
  console.log('Node.js 版本:', process.version);
  
  try {
    // 连接数据库
    await mongoose.connect(MONGODB_URI, {
      bufferCommands: false,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
      family: 4,
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    
    console.log('✅ MongoDB 连接成功!');
    console.log('数据库名称:', mongoose.connection.name);
    console.log('连接状态:', mongoose.connection.readyState);
    
    // 获取数据库信息
    const db = mongoose.connection.db;
    const collections = await db.listCollections().toArray();
    console.log('集合数量:', collections.length);
    
    if (collections.length > 0) {
      console.log('集合列表:');
      collections.forEach(function(collection) {
        console.log('  - ' + collection.name);
      });
    }
    
    // 断开连接
    await mongoose.disconnect();
    console.log('✅ 连接已断开');
    
  } catch (error) {
    console.error('❌ MongoDB 连接失败:', error.message);
    
    if (error.message.includes('ECONNREFUSED')) {
      console.log('\n💡 提示: MongoDB 服务可能没有运行');
      console.log('请尝试以下解决方案:');
      console.log('1. 安装并启动 MongoDB 服务');
      console.log('2. 使用 MongoDB Atlas 云数据库');
      console.log('3. 使用 Docker 运行 MongoDB');
    }
    
    if (error.message.includes('MongoParseError')) {
      console.log('\n💡 提示: 连接字符串格式错误');
      console.log('请检查 MONGODB_URI 环境变量');
    }
    
    process.exit(1);
  }
}

// 运行测试
testMongoDBConnection();
