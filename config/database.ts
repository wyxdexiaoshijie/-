import mongoose from 'mongoose';

// MongoDB 连接配置
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/starry-dream-app';

// 连接选项
const connectOptions = {
  bufferCommands: false,
  maxPoolSize: 10,
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45000,
  family: 4
};

// 连接状态
let isConnected = false;

// 连接数据库
export async function connectToDatabase() {
  if (isConnected) {
    console.log('✅ MongoDB 已经连接');
    return;
  }

  try {
    console.log('🔄 正在连接 MongoDB...');
    console.log('连接地址:', MONGODB_URI);
    
    await mongoose.connect(MONGODB_URI, connectOptions);
    
    isConnected = true;
    console.log('✅ MongoDB 连接成功!');
    
    // 监听连接事件
    mongoose.connection.on('connected', () => {
      console.log('🎉 MongoDB 连接已建立');
    });
    
    mongoose.connection.on('error', (err) => {
      console.error('❌ MongoDB 连接错误:', err);
      isConnected = false;
    });
    
    mongoose.connection.on('disconnected', () => {
      console.log('⚠️ MongoDB 连接已断开');
      isConnected = false;
    });
    
  } catch (error) {
    console.error('❌ MongoDB 连接失败:', error);
    isConnected = false;
    throw error;
  }
}

// 断开数据库连接
export async function disconnectFromDatabase() {
  if (!isConnected) {
    return;
  }
  
  try {
    await mongoose.disconnect();
    isConnected = false;
    console.log('✅ MongoDB 连接已断开');
  } catch (error) {
    console.error('❌ 断开 MongoDB 连接失败:', error);
  }
}

// 获取连接状态
export function getConnectionStatus() {
  return {
    isConnected,
    readyState: mongoose.connection.readyState
  };
}

export default connectToDatabase;
