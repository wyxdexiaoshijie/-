#!/usr/bin/env node

/**
 * 数据库初始化脚本
 * 用于将静态数据导入到 MongoDB
 */

const { MongoClient } = require('mongodb');
const path = require('path');

// 静态数据
const MOCK_DREAMS = [
  {
    title: "飞翔的梦境",
    images: ["/flying-dream-starry-night.png", "/placeholder.svg?height=300&width=400&text=飞翔梦境2"],
    description: "在星空中自由飞翔，感受无重力的美妙。这是一个关于自由和解脱的梦境，通常代表着对现实束缚的渴望突破...",
    content: "梦见自己在夜空中飞翔，周围是闪烁的星星和柔和的月光。身体轻盈如羽毛，可以随意改变方向和高度。下方是熟悉的城市，但看起来如此渺小和宁静。这种飞翔的感觉带来了前所未有的自由感和快乐。",
    likes: 234,
    comments: 45,
    tags: ["飞翔", "自由", "星空"],
    interpretation: "飞翔梦境通常象征着对自由的渴望和对现实束缚的突破愿望。在心理学中，这类梦境反映了做梦者内心深处对独立和解脱的渴望。",
    isFollowing: true,
  },
  {
    title: "海洋深处的秘密",
    images: ["/mystical-ocean-depths.png", "/placeholder.svg?height=300&width=400&text=海洋梦境2"],
    description: "潜入深海，遇见发光的海洋生物，探索未知的水下世界...",
    content: "梦中我潜入了深蓝色的海洋，水中有着奇异的发光生物游来游去。海底有着美丽的珊瑚城堡，还有会说话的鱼儿。整个海底世界充满了神秘和魔法的气息。",
    likes: 189,
    comments: 32,
    tags: ["海洋", "探索", "神秘"],
    interpretation: "海洋梦境代表着潜意识的探索和内心深处的情感。深海象征着未知的自我和隐藏的情感世界。",
    isFollowing: false,
  }
];

const MOCK_USERS = [
  {
    username: "星辰",
    email: "xingchen@example.com",
    avatar: "/user-avatar-1.png",
    isVIP: true,
  },
  {
    username: "月光",
    email: "yueguang@example.com",
    avatar: "/diverse-user-avatar-set-2.png",
    isVIP: true,
  },
  {
    username: "银河",
    email: "yinhe@example.com",
    avatar: "/diverse-user-avatars-3.png",
    isVIP: false,
  }
];

const MOCK_MUSIC = [
  {
    title: "星空下的冥想",
    artist: "梦境音乐家",
    duration: "15:30",
    cover: "/music-cover-1.png",
    url: "data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OScTgwOUarm7blmGgU7k9n1unEiBC13yO/eizEIHWq+8+OWT",
    category: "助眠",
    playCount: 0,
  },
  {
    title: "深海的呼唤",
    artist: "自然之声",
    duration: "12:45",
    cover: "/music-cover-2.png",
    url: "data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OScTgwOUarm7blmGgU7k9n1unEiBC13yO/eizEIHWq+8+OWT",
    category: "自然",
    playCount: 0,
  }
];

const MOCK_SLEEP_MASTERS = [
  {
    name: "温柔小姐姐",
    avatar: "/sleep-master-1.png",
    rating: 4.9,
    price: "￥68/小时",
    specialty: "温柔陪伴",
    online: true,
    description: "专业助眠师，擅长温柔陪伴",
    experience: 3,
    languages: ["中文", "英文"],
    availableTime: ["19:00-22:00", "22:00-01:00"],
  },
  {
    name: "心理导师",
    avatar: "/sleep-master-2.png",
    rating: 4.8,
    price: "￥88/小时",
    specialty: "心理疏导",
    online: false,
    description: "专业心理疏导师",
    experience: 5,
    languages: ["中文"],
    availableTime: ["20:00-23:00"],
  }
];

const MOCK_BADGES = [
  {
    name: "梦境探索者",
    icon: "🔍",
    description: "解析了10个梦境",
    requirement: "解析了10个梦境",
    category: "成就"
  },
  {
    name: "星空漫步者",
    icon: "⭐",
    description: "在星图中聊天100次",
    requirement: "在星图中聊天100次",
    category: "社交"
  },
  {
    name: "VIP会员",
    icon: "👑",
    description: "成为VIP会员",
    requirement: "成为VIP会员",
    category: "VIP"
  }
];

async function initDatabase() {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/starry-dream-app';
  const client = new MongoClient(uri);

  try {
    console.log('🔌 连接到 MongoDB...');
    await client.connect();
    console.log('✅ 数据库连接成功');

    const db = client.db();
    
    // 清空现有数据
    console.log('🧹 清空现有数据...');
    await Promise.all([
      db.collection('dreams').deleteMany({}),
      db.collection('users').deleteMany({}),
      db.collection('music').deleteMany({}),
      db.collection('sleepmasters').deleteMany({}),
      db.collection('badges').deleteMany({}),
      db.collection('comments').deleteMany({})
    ]);
    console.log('✅ 数据清理完成');

    // 创建徽章
    console.log('🏅 创建徽章...');
    const badges = await db.collection('badges').insertMany(MOCK_BADGES);
    console.log(`✅ 创建了 ${MOCK_BADGES.length} 个徽章`);

    // 创建用户
    console.log('👥 创建用户...');
    const users = await db.collection('users').insertMany(
      MOCK_USERS.map((user, index) => ({
        ...user,
        badges: Object.values(badges.insertedIds).slice(0, 3),
        followers: [],
        following: [],
        createdAt: new Date(),
        updatedAt: new Date()
      }))
    );
    console.log(`✅ 创建了 ${MOCK_USERS.length} 个用户`);

    // 创建梦境
    console.log('💭 创建梦境...');
    const dreams = await db.collection('dreams').insertMany(
      MOCK_DREAMS.map((dream, index) => ({
        ...dream,
        authorId: Object.values(users.insertedIds)[index % MOCK_USERS.length],
        author: MOCK_USERS[index % MOCK_USERS.length].username,
        createdAt: new Date(),
        updatedAt: new Date()
      }))
    );
    console.log(`✅ 创建了 ${MOCK_DREAMS.length} 个梦境`);

    // 创建音乐
    console.log('🎵 创建音乐...');
    const music = await db.collection('music').insertMany(
      MOCK_MUSIC.map(item => ({
        ...item,
        createdAt: new Date(),
        updatedAt: new Date()
      }))
    );
    console.log(`✅ 创建了 ${MOCK_MUSIC.length} 首音乐`);

    // 创建助眠师
    console.log('🧘 创建助眠师...');
    const sleepMasters = await db.collection('sleepmasters').insertMany(
      MOCK_SLEEP_MASTERS.map(item => ({
        ...item,
        createdAt: new Date(),
        updatedAt: new Date()
      }))
    );
    console.log(`✅ 创建了 ${MOCK_SLEEP_MASTERS.length} 个助眠师`);

    console.log('\n🎉 数据库初始化完成！');
    console.log('\n📊 数据统计:');
    console.log(`   - 用户: ${MOCK_USERS.length} 个`);
    console.log(`   - 梦境: ${MOCK_DREAMS.length} 个`);
    console.log(`   - 音乐: ${MOCK_MUSIC.length} 首`);
    console.log(`   - 助眠师: ${MOCK_SLEEP_MASTERS.length} 个`);
    console.log(`   - 徽章: ${MOCK_BADGES.length} 个`);

  } catch (error) {
    console.error('❌ 数据库初始化失败:', error);
    process.exit(1);
  } finally {
    await client.close();
    console.log('\n🔌 数据库连接已关闭');
  }
}

// 如果直接运行此脚本，则执行初始化
if (require.main === module) {
  initDatabase();
}

module.exports = { initDatabase };
