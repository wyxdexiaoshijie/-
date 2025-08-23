import connectDB from './mongodb';
import TreeHoleMessage from './models/TreeHoleMessage';

const sampleMessages = [
  {
    content: "今天看到夕阳西下，突然觉得生活还是很美好的。虽然有很多烦恼，但这一刻的宁静让我觉得一切都值得。",
    authorName: "夕阳观察者",
    isAnonymous: true,
    mood: "hopeful",
    tags: ["夕阳", "美好", "宁静"],
    status: "approved"
  },
  {
    content: "最近工作压力很大，每天都感觉喘不过气来。希望能找到一个平衡点，让自己不那么焦虑。",
    authorName: "匿名用户",
    isAnonymous: true,
    mood: "anxious",
    tags: ["工作", "压力", "焦虑"],
    status: "approved"
  },
  {
    content: "今天收到了朋友的一条暖心消息，瞬间觉得世界都亮了。感谢生命中所有温暖的人。",
    authorName: "感恩的心",
    isAnonymous: true,
    mood: "grateful",
    tags: ["友情", "温暖", "感恩"],
    status: "approved"
  },
  {
    content: "深夜时分，一个人在房间里听着音乐，思考着人生的意义。有时候孤独也是一种享受。",
    authorName: "夜猫子",
    isAnonymous: true,
    mood: "lonely",
    tags: ["深夜", "音乐", "思考"],
    status: "approved"
  },
  {
    content: "刚刚完成了一个困扰我很久的项目，那种成就感真的无法言喻！努力终于有了回报。",
    authorName: "努力者",
    isAnonymous: true,
    mood: "excited",
    tags: ["成就", "努力", "项目"],
    status: "approved"
  },
  {
    content: "有时候觉得自己像一片叶子，随风飘荡，不知道要去哪里。但也许这就是生活的常态吧。",
    authorName: "漂泊者",
    isAnonymous: true,
    mood: "confused",
    tags: ["迷茫", "生活", "思考"],
    status: "approved"
  },
  {
    content: "今天和家人一起吃饭，聊天时突然意识到这些平凡的时刻是多么珍贵。家人的陪伴是最大的幸福。",
    authorName: "家庭守护者",
    isAnonymous: true,
    mood: "happy",
    tags: ["家人", "幸福", "陪伴"],
    status: "approved"
  },
  {
    content: "失恋了，心情很低落。但朋友们都在安慰我，让我觉得虽然失去了爱情，但还有友情在身边。",
    authorName: "疗伤中",
    isAnonymous: true,
    mood: "sad",
    tags: ["失恋", "友情", "疗伤"],
    status: "approved"
  },
  {
    content: "第一次独自旅行，虽然有点紧张，但更多的是兴奋。期待在路上遇到不一样的自己。",
    authorName: "独行者",
    isAnonymous: true,
    mood: "excited",
    tags: ["旅行", "独自", "成长"],
    status: "approved"
  },
  {
    content: "看着窗外的雨滴，想起了很多往事。有些回忆甜蜜，有些让人心酸，但都是人生的一部分。",
    authorName: "回忆收集者",
    isAnonymous: true,
    mood: "sad",
    tags: ["雨天", "回忆", "往事"],
    status: "approved"
  }
];

export async function seedTreeHoleMessages() {
  try {
    await connectDB();

    // 检查是否已经有数据
    const existingCount = await TreeHoleMessage.countDocuments();
    if (existingCount > 0) {
      console.log(`数据库中已有 ${existingCount} 条树洞消息，跳过种子数据初始化`);
      return;
    }

    // 插入示例数据
    const messages = await TreeHoleMessage.insertMany(sampleMessages);
    console.log(`✅ 成功插入 ${messages.length} 条树洞消息示例数据`);

    // 显示统计信息
    const stats = await TreeHoleMessage.aggregate([
      { $match: { status: 'approved' } },
      { $group: { _id: '$mood', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    console.log('📊 心情统计:');
    stats.forEach(stat => {
      const moodEmoji = {
        happy: '😊',
        sad: '😢',
        anxious: '😰',
        excited: '🎉',
        confused: '🤔',
        grateful: '🙏',
        lonely: '😔',
        hopeful: '🌟'
      };
      console.log(`  ${moodEmoji[stat._id] || '❓'} ${stat._id}: ${stat.count} 条`);
    });

  } catch (error) {
    console.error('❌ 树洞消息种子数据初始化失败:', error);
    throw error;
  }
}

// 如果直接运行此文件，则执行种子数据初始化
if (require.main === module) {
  seedTreeHoleMessages()
    .then(() => {
      console.log('🎉 树洞消息种子数据初始化完成');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 种子数据初始化失败:', error);
      process.exit(1);
    });
}
