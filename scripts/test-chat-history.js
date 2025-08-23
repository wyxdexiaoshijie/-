// 由于这是一个测试脚本，我们需要使用动态导入
async function importModules() {
  const { connectDB } = await import('../lib/mongodb.js');
  const ChatHistoryModule = await import('../lib/models/ChatHistory.js');
  const DreamVideoModule = await import('../lib/models/DreamVideo.js');
  const UserModule = await import('../lib/models/User.js');

  return {
    connectDB,
    ChatHistory: ChatHistoryModule.default,
    DreamVideo: DreamVideoModule.default,
    User: UserModule.default
  };
}

async function testChatHistoryAPI() {
  try {
    console.log('📦 导入模块...');
    const { connectDB, ChatHistory, DreamVideo, User } = await importModules();

    console.log('🔗 连接数据库...');
    await connectDB();
    console.log('✅ 数据库连接成功');

    // 测试用户ID（使用现有用户）
    const testUserId = '68a35586121788306923e6a6';

    // 检查用户是否存在
    const user = await User.findById(testUserId);
    if (!user) {
      console.log('❌ 测试用户不存在，请先运行数据库初始化脚本');
      return;
    }
    console.log('✅ 找到测试用户:', user.username);

    // 测试聊天记录创建
    console.log('\n📝 测试聊天记录创建...');
    const testChatData = {
      userId: testUserId,
      username: user.username,
      chatType: 'tree-hole',
      title: '测试聊天 - ' + new Date().toLocaleDateString(),
      messages: [
        {
          id: 1,
          text: '我昨天做了一个很奇怪的梦',
          sender: 'user',
          time: Date.now().toString()
        },
        {
          id: 2,
          text: '能告诉我你梦到了什么吗？',
          sender: 'other',
          time: Date.now().toString()
        },
        {
          id: 3,
          text: '我梦见自己在天空中飞翔，周围都是星星，感觉很自由很快乐',
          sender: 'user',
          time: Date.now().toString()
        }
      ],
      startTime: new Date(Date.now() - 300000), // 5分钟前
      endTime: new Date(),
      duration: 300 // 5分钟
    };

    const chatHistory = new ChatHistory(testChatData);
    await chatHistory.save();
    console.log('✅ 聊天记录创建成功:', chatHistory._id);

    // 测试梦境视频创建
    console.log('\n🎬 测试梦境视频记录创建...');
    const dreamContent = testChatData.messages
      .filter(msg => msg.sender === 'user')
      .map(msg => msg.text)
      .join(' ');

    const testVideoData = {
      userId: testUserId,
      username: user.username,
      dreamContent: dreamContent,
      dreamTitle: '测试梦境视频 - ' + new Date().toLocaleDateString(),
      generationParams: {
        model: 'sora',
        prompt: `基于以下梦境内容生成视频：${dreamContent}`,
        duration: 10,
        resolution: '480x480'
      },
      tags: ['树洞', '梦境', 'AI生成', '测试'],
      isPublic: true,
      status: 'pending'
    };

    const dreamVideo = new DreamVideo(testVideoData);
    await dreamVideo.save();
    console.log('✅ 梦境视频记录创建成功:', dreamVideo._id);

    // 查询测试
    console.log('\n🔍 测试数据查询...');

    // 查询聊天记录
    const chatHistories = await ChatHistory.find({ userId: testUserId })
      .populate('userId', 'username avatar')
      .sort({ createdAt: -1 })
      .limit(5);
    console.log(`✅ 找到 ${chatHistories.length} 条聊天记录`);

    // 查询梦境视频
    const dreamVideos = await DreamVideo.find({ userId: testUserId })
      .populate('userId', 'username avatar')
      .sort({ createdAt: -1 })
      .limit(5);
    console.log(`✅ 找到 ${dreamVideos.length} 个梦境视频记录`);

    // 显示详细信息
    console.log('\n📊 聊天记录详情:');
    chatHistories.forEach((chat, index) => {
      console.log(`${index + 1}. ${chat.title}`);
      console.log(`   类型: ${chat.chatType}`);
      console.log(`   消息数: ${chat.messages.length}`);
      console.log(`   时长: ${chat.duration}秒`);
      console.log(`   创建时间: ${chat.createdAt.toLocaleString('zh-CN')}`);
    });

    console.log('\n🎥 梦境视频详情:');
    dreamVideos.forEach((video, index) => {
      console.log(`${index + 1}. ${video.dreamTitle}`);
      console.log(`   状态: ${video.status}`);
      console.log(`   标签: ${video.tags.join(', ')}`);
      console.log(`   创建时间: ${video.createdAt.toLocaleString('zh-CN')}`);
    });

    console.log('\n🎉 所有测试完成！');

  } catch (error) {
    console.error('❌ 测试失败:', error);
  } finally {
    process.exit(0);
  }
}

// 运行测试
testChatHistoryAPI();
