const mongoose = require('mongoose');
const Video = require('../lib/database/models/Video');

// 连接数据库
async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/starry-dream', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('数据库连接成功');
  } catch (error) {
    console.error('数据库连接失败:', error);
    process.exit(1);
  }
}

// 示例视频数据
const sampleVideos = [
  {
    title: '梦境的科学解释',
    description: '从神经科学角度深入解析梦境形成的机制和原理',
    videoUrl: '', // 暂时为空，避免CORS问题
    thumbnailUrl: '/placeholder.svg?height=120&width=200&text=科普视频1',
    duration: '8:30',
    dreamId: new mongoose.Types.ObjectId(), // 模拟梦境ID
    dreamTitle: '科学探索梦境',
    dreamDescription: '探索梦境背后的科学原理',
    userId: new mongoose.Types.ObjectId(), // 模拟用户ID
    userName: '梦境科普专家',
    generationType: 'template_based',
    generationModel: 'educational-template',
    category: '梦境科普',
    tags: ['科学', '神经学', '梦境机制'],
    status: 'completed',
    isPublic: true,
    isApproved: true,
    viewCount: 1250,
    likeCount: 89,
    shareCount: 23,
    storageProvider: 'oss',
    storagePath: '/videos/science-explanation.mp4'
  },
  {
    title: '常见梦境符号解读',
    description: '深入解析梦境中常见符号的含义和心理学意义',
    videoUrl: '', // 暂时为空，避免CORS问题
    thumbnailUrl: '/placeholder.svg?height=120&width=200&text=科普视频2',
    duration: '12:15',
    dreamId: new mongoose.Types.ObjectId(),
    dreamTitle: '符号解析梦境',
    dreamDescription: '解读梦境中的各种符号含义',
    userId: new mongoose.Types.ObjectId(),
    userName: '心理学专家',
    generationType: 'template_based',
    generationModel: 'symbol-analysis-template',
    category: '梦境科普',
    tags: ['符号学', '心理分析', '梦境解读'],
    status: 'completed',
    isPublic: true,
    isApproved: true,
    viewCount: 2100,
    likeCount: 156,
    shareCount: 45,
    storageProvider: 'oss',
    storagePath: '/videos/symbol-interpretation.mp4'
  },
  {
    title: '如何记录和分析梦境',
    description: '实用的梦境记录技巧和科学的分析方法',
    videoUrl: '', // 暂时为空，避免CORS问题
    thumbnailUrl: '/placeholder.svg?height=120&width=200&text=科普视频3',
    duration: '10:45',
    dreamId: new mongoose.Types.ObjectId(),
    dreamTitle: '梦境记录方法',
    dreamDescription: '学习如何有效记录和分析梦境',
    userId: new mongoose.Types.ObjectId(),
    userName: '梦境研究员',
    generationType: 'template_based',
    generationModel: 'tutorial-template',
    category: '梦境科普',
    tags: ['记录技巧', '分析方法', '实用指南'],
    status: 'completed',
    isPublic: true,
    isApproved: true,
    viewCount: 1800,
    likeCount: 134,
    shareCount: 67,
    storageProvider: 'oss',
    storagePath: '/videos/dream-recording.mp4'
  },
  {
    title: '梦境还原 - 飞翔的梦',
    description: '基于用户梦境"在天空中自由飞翔"生成的视觉化还原视频',
    videoUrl: '', // 暂时为空，避免CORS问题
    thumbnailUrl: '/placeholder.svg?height=120&width=200&text=飞翔梦境',
    duration: '0:45',
    dreamId: new mongoose.Types.ObjectId(),
    dreamTitle: '飞翔的梦',
    dreamDescription: '梦见自己在蓝天白云中自由飞翔，感受无拘无束的快乐',
    userId: new mongoose.Types.ObjectId(),
    userName: '星空漫步者',
    generationType: 'ai_generated',
    generationModel: 'stable-video-diffusion',
    generationPrompt: 'Create a dreamy video of flying through blue sky with white clouds, ethereal and peaceful',
    category: '梦境还原',
    tags: ['飞翔', '自由', '天空'],
    status: 'completed',
    isPublic: true,
    isApproved: true,
    viewCount: 890,
    likeCount: 67,
    shareCount: 12,
    storageProvider: 'oss',
    storagePath: '/videos/flying-dream.mp4'
  },
  {
    title: '梦境还原 - 海底世界',
    description: '基于用户梦境"在深海中游泳"生成的视觉化还原视频',
    videoUrl: '', // 暂时为空，避免CORS问题
    thumbnailUrl: '/placeholder.svg?height=120&width=200&text=海底梦境',
    duration: '1:20',
    dreamId: new mongoose.Types.ObjectId(),
    dreamTitle: '海底世界',
    dreamDescription: '梦见自己在深蓝的海底游泳，周围有美丽的珊瑚和鱼群',
    userId: new mongoose.Types.ObjectId(),
    userName: '深海探索者',
    generationType: 'ai_generated',
    generationModel: 'stable-video-diffusion',
    generationPrompt: 'Underwater dream scene with coral reefs, colorful fish, deep blue ocean, peaceful swimming',
    category: '梦境还原',
    tags: ['海洋', '游泳', '珊瑚'],
    status: 'completed',
    isPublic: true,
    isApproved: true,
    viewCount: 1200,
    likeCount: 89,
    shareCount: 34,
    storageProvider: 'oss',
    storagePath: '/videos/underwater-dream.mp4'
  }
];

// 初始化视频数据
async function initVideoData() {
  try {
    await connectDB();

    // 清空现有视频数据（可选）
    console.log('清空现有视频数据...');
    await Video.deleteMany({});

    // 插入示例数据
    console.log('插入示例视频数据...');
    const videos = await Video.insertMany(sampleVideos);

    console.log(`成功创建 ${videos.length} 个视频记录:`);
    videos.forEach((video, index) => {
      console.log(`${index + 1}. ${video.title} (${video.category})`);
    });

    // 创建索引
    console.log('创建数据库索引...');
    await Video.createIndexes();

    console.log('视频数据初始化完成！');

  } catch (error) {
    console.error('初始化视频数据失败:', error);
  } finally {
    await mongoose.connection.close();
    console.log('数据库连接已关闭');
  }
}

// 如果直接运行此脚本
if (require.main === module) {
  initVideoData();
}

module.exports = { initVideoData, sampleVideos };
