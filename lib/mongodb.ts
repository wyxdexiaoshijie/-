import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/starry-dream-app';

if (!MONGODB_URI) {
  throw new Error('请定义 MONGODB_URI 环境变量在 .env.local 文件中');
}

// 定义缓存类型
interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

// 创建缓存对象
let cached: MongooseCache = { conn: null, promise: null };

async function connectDB() {
  if (cached.conn) {
    console.log('✅ 使用缓存的 MongoDB 连接');
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
      family: 4
    };

    console.log('🔄 正在连接 MongoDB...');
    console.log('连接地址:', MONGODB_URI);

    cached.promise = mongoose.connect(MONGODB_URI, opts).then((mongoose) => {
      console.log('✅ MongoDB 连接成功!');
      return mongoose;
    });
  }

  try {
    cached.conn = await cached.promise;
    
    // 监听连接事件
    mongoose.connection.on('connected', () => {
      console.log('🎉 MongoDB 连接已建立');
    });
    
    mongoose.connection.on('error', (err) => {
      console.error('❌ MongoDB 连接错误:', err);
      cached.promise = null;
      cached.conn = null;
    });
    
    mongoose.connection.on('disconnected', () => {
      console.log('⚠️ MongoDB 连接已断开');
      cached.promise = null;
      cached.conn = null;
    });
    
  } catch (e) {
    cached.promise = null;
    console.error('❌ MongoDB 连接失败:', e);
    throw e;
  }

  return cached.conn;
}

export default connectDB;
