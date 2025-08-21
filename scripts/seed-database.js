import mongoose from 'mongoose';
import { fileURLToPath } from 'url';
import path from 'path';
import { generateRealMusicData } from './generate-music-resources.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 数据库连接
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/starry-dream-app';

// 定义数据模型
const dreamSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  content: { type: String, required: true },
  images: [String],
  tags: [String],
  author: { type: String, required: true },
  authorId: {
    _id: String,
    username: String,
    avatar: String
  },
  interpretation: String,
  isFollowing: { type: Boolean, default: false },
  likes: { type: Number, default: 0 },
  comments: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: String,
  avatar: String,
  bio: String,
  followers: { type: Number, default: 0 },
  following: { type: Number, default: 0 },
  dreamCount: { type: Number, default: 0 },
  isVip: { type: Boolean, default: false },
  badges: [String],
  createdAt: { type: Date, default: Date.now }
});

const musicSchema = new mongoose.Schema({
  title: { type: String, required: true },
  artist: { type: String, required: true },
  duration: String,
  cover: String,
  url: String,
  category: String,
  tags: [String],
  plays: { type: Number, default: 0 },
  likes: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

const sleepMasterSchema = new mongoose.Schema({
  name: { type: String, required: true },
  avatar: String,
  rating: { type: Number, default: 5.0 },
  price: String,
  specialty: String,
  bio: String,
  online: { type: Boolean, default: false },
  totalSessions: { type: Number, default: 0 },
  experience: String,
  tags: [String],
  createdAt: { type: Date, default: Date.now }
});

const commentSchema = new mongoose.Schema({
  dreamId: { type: mongoose.Schema.Types.ObjectId, ref: 'Dream' },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  content: { type: String, required: true },
  likes: { type: Number, default: 0 },
  replies: [{
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    content: String,
    createdAt: { type: Date, default: Date.now }
  }],
  createdAt: { type: Date, default: Date.now }
});

const treeHoleSchema = new mongoose.Schema({
  content: { type: String, required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  anonymous: { type: Boolean, default: true },
  likes: { type: Number, default: 0 },
  replies: { type: Number, default: 0 },
  tags: [String],
  createdAt: { type: Date, default: Date.now }
});

// 创建模型
const Dream = mongoose.model('Dream', dreamSchema);
const User = mongoose.model('User', userSchema);
const Music = mongoose.model('Music', musicSchema);
const SleepMaster = mongoose.model('SleepMaster', sleepMasterSchema);
const Comment = mongoose.model('Comment', commentSchema);
const TreeHole = mongoose.model('TreeHole', treeHoleSchema);

// Mock数据生成器
const generateUsers = (count = 50) => {
  const users = [];
  const avatars = [
    'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop&crop=face',
    'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=100&h=100&fit=crop&crop=face',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face',
    'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face',
    'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face'
  ];

  const usernames = [
    '星辰', '月光', '银河', '流星', '彗星', '北斗', '织女', '牛郎', '天狼', '昴宿',
    '参宿', '心宿', '角宿', '亢宿', '氐宿', '房宿', '尾宿', '箕宿', '斗宿', '女宿',
    '梦境探索者', '星空漫步者', '深海漫游者', '时光旅人', '森林守护者', '宇宙探险家',
    '魔法学徒', '云端旅者', '镜界探索者', '夜空守望者', '梦境收集家', '星光使者',
    '月影舞者', '晨曦守护', '暮色诗人', '极光追寻者', '彩虹编织者', '风语者',
    '雨声倾听者', '雪花舞者', '阳光收集者', '影子画师', '时间旅者', '空间行者',
    '维度穿越者', '量子漫游者', '星际使者', '宇宙诗人', '银河画家', '星云舞者'
  ];

  for (let i = 0; i < count; i++) {
    users.push({
      username: usernames[i] || `用户${i + 1}`,
      email: `user${i + 1}@starry-dream.com`,
      avatar: avatars[i % avatars.length],
      bio: `这是${usernames[i] || `用户${i + 1}`}的个人简介，热爱探索梦境的奥秘。`,
      followers: Math.floor(Math.random() * 1000),
      following: Math.floor(Math.random() * 500),
      dreamCount: Math.floor(Math.random() * 50),
      isVip: Math.random() > 0.8,
      badges: ['梦境探索者', '星空漫步者'].slice(0, Math.floor(Math.random() * 3)),
      createdAt: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000)
    });
  }

  return users;
};

const generateDreams = (users, count = 100) => {
  const dreams = [];
  const dreamTitles = [
    '飞翔的梦境', '海洋深处的秘密', '时光隧道之旅', '森林精灵的邀请', '星际穿越',
    '魔法学院', '云端城堡', '镜中世界', '彩虹桥的尽头', '月光下的舞会',
    '神秘的图书馆', '会说话的动物', '漂浮的岛屿', '水晶洞穴', '火焰山脉',
    '冰雪王国', '沙漠绿洲', '地下城市', '天空之城', '深海宫殿',
    '时间停止的世界', '重力消失的空间', '颜色消失的城市', '声音的王国', '触感的迷宫',
    '记忆的花园', '情感的海洋', '思想的森林', '灵魂的山峰', '心灵的河流'
  ];

  const dreamTags = [
    ['飞翔', '自由', '天空'], ['海洋', '探索', '神秘'], ['时光', '童年', '回忆'],
    ['森林', '精灵', '魔法'], ['宇宙', '探险', '未来'], ['魔法', '学院', '奇幻'],
    ['云朵', '城堡', '天使'], ['镜子', '平行世界', '奇幻'], ['彩虹', '希望', '美好'],
    ['月光', '舞蹈', '浪漫'], ['书籍', '知识', '智慧'], ['动物', '交流', '和谐'],
    ['岛屿', '漂浮', '奇迹'], ['水晶', '洞穴', '神秘'], ['火焰', '山脉', '力量']
  ];

  const images = [
    'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop',
    'https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?w=400&h=300&fit=crop',
    'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=400&h=300&fit=crop',
    'https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=400&h=300&fit=crop',
    'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=400&h=300&fit=crop',
    'https://images.unsplash.com/photo-1583212292454-1fe6229603b7?w=400&h=300&fit=crop'
  ];

  for (let i = 0; i < count; i++) {
    const user = users[Math.floor(Math.random() * users.length)];
    const titleIndex = i % dreamTitles.length;
    const tagIndex = i % dreamTags.length;

    dreams.push({
      title: dreamTitles[titleIndex] + (i >= dreamTitles.length ? ` ${Math.floor(i / dreamTitles.length) + 1}` : ''),
      description: `这是一个关于${dreamTitles[titleIndex]}的神奇梦境，充满了奇幻色彩和深刻寓意...`,
      content: `在这个梦境中，我体验了前所未有的${dreamTags[tagIndex][0]}感受。整个场景如此真实，仿佛我真的置身于${dreamTags[tagIndex][1]}的世界中。这种体验让我对${dreamTags[tagIndex][2]}有了全新的理解和感悟。梦境中的每一个细节都深深印在我的脑海里，让我久久难以忘怀。`,
      images: [
        images[Math.floor(Math.random() * images.length)],
        images[Math.floor(Math.random() * images.length)]
      ],
      tags: dreamTags[tagIndex],
      author: user.username,
      authorId: {
        _id: user._id || new mongoose.Types.ObjectId(),
        username: user.username,
        avatar: user.avatar
      },
      interpretation: `${dreamTitles[titleIndex]}通常象征着${dreamTags[tagIndex][0]}的渴望和对${dreamTags[tagIndex][1]}的探索。在心理学角度来看，这类梦境反映了做梦者内心深处对${dreamTags[tagIndex][2]}的向往。`,
      isFollowing: Math.random() > 0.7,
      likes: Math.floor(Math.random() * 500),
      comments: Math.floor(Math.random() * 100),
      createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
      updatedAt: new Date()
    });
  }

  return dreams;
};

const generateMusic = (count = 30) => {
  // 使用专门的音乐资源生成器
  const realMusicData = generateRealMusicData();
  const music = [];

  // 如果需要更多音乐，循环使用现有数据
  for (let i = 0; i < count; i++) {
    const musicIndex = i % realMusicData.length;
    const baseMusic = realMusicData[musicIndex];

    music.push({
      ...baseMusic,
      title: baseMusic.title + (i >= realMusicData.length ? ` ${Math.floor(i / realMusicData.length) + 1}` : ''),
      plays: Math.floor(Math.random() * 10000),
      likes: Math.floor(Math.random() * 1000),
      createdAt: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000)
    });
  }

  return music;
};

const generateSleepMasters = (count = 20) => {
  const masters = [];
  const names = [
    '温柔小姐姐', '心理导师', '冥想大师', '声音治疗师', '催眠专家',
    '心理咨询师', '睡眠专家', '放松指导师', '情感陪伴师', '夜间守护者',
    '梦境解析师', '心灵导师', '安眠使者', '温暖陪伴', '治愈系小哥哥',
    '专业心理师', '睡前故事家', '音乐治疗师', '芳香疗法师', '瑜伽导师'
  ];

  const specialties = [
    '温柔陪伴', '心理疏导', '冥想引导', '声音治疗', '催眠放松',
    '情感支持', '睡眠指导', '压力释放', '焦虑缓解', '深度放松'
  ];

  const avatars = [
    'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
    'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&h=150&fit=crop&crop=face'
  ];

  for (let i = 0; i < count; i++) {
    masters.push({
      name: names[i % names.length],
      avatar: avatars[i % avatars.length],
      rating: (4.5 + Math.random() * 0.5).toFixed(1),
      price: `￥${Math.floor(Math.random() * 50) + 30}/小时`,
      specialty: specialties[Math.floor(Math.random() * specialties.length)],
      bio: `专业的${specialties[Math.floor(Math.random() * specialties.length)]}师，拥有丰富的经验，致力于帮助用户获得更好的睡眠质量。`,
      online: Math.random() > 0.5,
      totalSessions: Math.floor(Math.random() * 1000) + 100,
      experience: `${Math.floor(Math.random() * 8) + 2}年`,
      tags: ['专业', '温柔', '耐心'].slice(0, Math.floor(Math.random() * 3) + 1),
      createdAt: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000)
    });
  }

  return masters;
};

const generateTreeHoleMessages = (users, count = 200) => {
  const messages = [];
  const contents = [
    '今天做了一个很奇怪的梦，梦见自己变成了一只蝴蝶...',
    '最近总是梦见已故的奶奶，她在梦里对我笑...',
    '梦见自己在无边的星空中漂浮，感觉很平静...',
    '工作压力好大，希望能在梦里找到一片净土...',
    '昨晚梦见了小时候的家，那种温暖的感觉好真实...',
    '为什么总是做噩梦？是不是心理有什么问题...',
    '梦见自己会飞，那种自由的感觉太美好了...',
    '在梦里遇见了理想中的自己，好想永远不要醒来...',
    '最近失眠严重，好想有个人陪我聊聊天...',
    '梦境总是那么神奇，让我对生活有了新的思考...'
  ];

  const tags = ['梦境', '心情', '思考', '回忆', '希望', '困惑', '感悟', '分享'];

  for (let i = 0; i < count; i++) {
    const user = users[Math.floor(Math.random() * users.length)];
    messages.push({
      content: contents[Math.floor(Math.random() * contents.length)] + ` (${i + 1})`,
      userId: user._id || new mongoose.Types.ObjectId(),
      anonymous: Math.random() > 0.3,
      likes: Math.floor(Math.random() * 50),
      replies: Math.floor(Math.random() * 20),
      tags: [tags[Math.floor(Math.random() * tags.length)]],
      createdAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000)
    });
  }

  return messages;
};

// 主要的种子数据函数
async function seedDatabase() {
  try {
    console.log('🌱 开始连接数据库...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ 数据库连接成功');

    // 清空现有数据
    console.log('🗑️  清空现有数据...');
    await Promise.all([
      Dream.deleteMany({}),
      User.deleteMany({}),
      Music.deleteMany({}),
      SleepMaster.deleteMany({}),
      Comment.deleteMany({}),
      TreeHole.deleteMany({})
    ]);
    console.log('✅ 现有数据已清空');

    // 生成并插入用户数据
    console.log('👥 生成用户数据...');
    const users = generateUsers(50);
    const insertedUsers = await User.insertMany(users);
    console.log(`✅ 已插入 ${insertedUsers.length} 个用户`);

    // 生成并插入梦境数据
    console.log('💭 生成梦境数据...');
    const dreams = generateDreams(insertedUsers, 100);
    const insertedDreams = await Dream.insertMany(dreams);
    console.log(`✅ 已插入 ${insertedDreams.length} 个梦境`);

    // 生成并插入音乐数据
    console.log('🎵 生成音乐数据...');
    const music = generateMusic(30);
    const insertedMusic = await Music.insertMany(music);
    console.log(`✅ 已插入 ${insertedMusic.length} 首音乐`);

    // 生成并插入睡眠大师数据
    console.log('😴 生成睡眠大师数据...');
    const sleepMasters = generateSleepMasters(20);
    const insertedMasters = await SleepMaster.insertMany(sleepMasters);
    console.log(`✅ 已插入 ${insertedMasters.length} 个睡眠大师`);

    // 生成并插入树洞消息数据
    console.log('🌳 生成树洞消息数据...');
    const treeHoleMessages = generateTreeHoleMessages(insertedUsers, 200);
    const insertedMessages = await TreeHole.insertMany(treeHoleMessages);
    console.log(`✅ 已插入 ${insertedMessages.length} 条树洞消息`);

    // 生成评论数据
    console.log('💬 生成评论数据...');
    const comments = [];
    for (let i = 0; i < 300; i++) {
      const dream = insertedDreams[Math.floor(Math.random() * insertedDreams.length)];
      const user = insertedUsers[Math.floor(Math.random() * insertedUsers.length)];

      comments.push({
        dreamId: dream._id,
        userId: user._id,
        content: `这个梦境解析很有意思！${i + 1}`,
        likes: Math.floor(Math.random() * 20),
        createdAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000)
      });
    }
    const insertedComments = await Comment.insertMany(comments);
    console.log(`✅ 已插入 ${insertedComments.length} 条评论`);

    console.log('🎉 数据库种子数据生成完成！');
    console.log('📊 数据统计:');
    console.log(`   - 用户: ${insertedUsers.length}`);
    console.log(`   - 梦境: ${insertedDreams.length}`);
    console.log(`   - 音乐: ${insertedMusic.length}`);
    console.log(`   - 睡眠大师: ${insertedMasters.length}`);
    console.log(`   - 树洞消息: ${insertedMessages.length}`);
    console.log(`   - 评论: ${insertedComments.length}`);

  } catch (error) {
    console.error('❌ 种子数据生成失败:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 数据库连接已断开');
  }
}

// 如果直接运行此脚本
if (import.meta.url === `file://${process.argv[1]}`) {
  seedDatabase();
}

export { seedDatabase };
