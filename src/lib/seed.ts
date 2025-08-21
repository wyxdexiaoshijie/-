import connectDB from './mongodb';
import Dream from './models/Dream';
import User from './models/User';
import Comment from './models/Comment';
import Music from './models/Music';
import SleepMaster from './models/SleepMaster';
import Badge from './models/Badge';
import { MOCK_DREAMS, MOCK_STAR_USERS, MOCK_COMMENTS, MOCK_MUSIC, MOCK_SLEEP_MASTERS, MOCK_BADGES } from './constants';

async function seedDatabase() {
  try {
    await connectDB();
    console.log('数据库连接成功');

    // 清空现有数据
    await Promise.all([
      Dream.deleteMany({}),
      User.deleteMany({}),
      Comment.deleteMany({}),
      Music.deleteMany({}),
      SleepMaster.deleteMany({}),
      Badge.deleteMany({})
    ]);
    console.log('清空现有数据完成');

    // 创建徽章
    const badges = await Badge.insertMany(MOCK_BADGES.map(badge => ({
      name: badge.name,
      icon: badge.icon,
      description: badge.description,
      requirement: badge.description,
      category: badge.name.includes('VIP') ? 'VIP' : '成就'
    })));
    console.log(`创建了 ${badges.length} 个徽章`);

    // 创建用户
    const users = await User.insertMany(MOCK_STAR_USERS.map((user, index) => ({
      username: user.name,
      email: `${user.name.toLowerCase()}@example.com`,
      avatar: user.avatar,
      isVIP: index < 5, // 前5个用户是VIP
      badges: badges.slice(0, 3).map(b => b._id) // 每个用户有3个徽章
    })));
    console.log(`创建了 ${users.length} 个用户`);

    // 创建梦境
    const dreams = await Dream.insertMany(MOCK_DREAMS.map((dream, index) => ({
      ...dream,
      authorId: users[index % users.length]._id,
      author: users[index % users.length].username
    })));
    console.log(`创建了 ${dreams.length} 个梦境`);

    // 创建评论
    const comments = await Comment.insertMany(MOCK_COMMENTS.map((comment, index) => ({
      ...comment,
      userId: users[index % users.length]._id,
      dreamId: dreams[index % dreams.length]._id
    })));
    console.log(`创建了 ${comments.length} 条评论`);

    // 创建音乐
    const music = await Music.insertMany(MOCK_MUSIC);
    console.log(`创建了 ${music.length} 首音乐`);

    // 创建助眠师
    const sleepMasters = await SleepMaster.insertMany(MOCK_SLEEP_MASTERS);
    console.log(`创建了 ${sleepMasters.length} 个助眠师`);

    console.log('数据库初始化完成！');
    process.exit(0);
  } catch (error) {
    console.error('数据库初始化失败:', error);
    process.exit(1);
  }
}

// 如果直接运行此文件，则执行初始化
if (require.main === module) {
  seedDatabase();
}

export default seedDatabase;
