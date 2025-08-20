#!/usr/bin/env node

/**
 * 添加评论数据脚本
 */

const { MongoClient } = require('mongodb');

const MOCK_COMMENTS = [
  {
    content: "我也经常做这样的梦！感觉很真实",
    user: "星空漫步者",
    avatar: "/user-avatar-1.png",
    likes: 12,
  },
  {
    content: "这个解析很专业，学到了很多",
    user: "梦境收集家",
    avatar: "/diverse-user-avatar-set-2.png",
    likes: 8,
  },
  {
    content: "飞翔的梦境总是让人向往自由",
    user: "夜空守望者",
    avatar: "/diverse-user-avatars-3.png",
    likes: 15,
  },
  {
    content: "深海梦境真的很神秘，我也做过类似的梦",
    user: "海洋探索者",
    avatar: "/user-avatar-4.png",
    likes: 9,
  },
  {
    content: "这个梦境解析很准确，感谢分享",
    user: "梦境分析师",
    avatar: "/user-avatar-5.png",
    likes: 11,
  }
];

async function addComments() {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/starry-dream-app';
  const client = new MongoClient(uri);

  try {
    console.log('🔌 连接到 MongoDB...');
    await client.connect();
    console.log('✅ 数据库连接成功');

    const db = client.db();
    
    // 获取现有的梦境和用户
    const dreams = await db.collection('dreams').find({}).toArray();
    const users = await db.collection('users').find({}).toArray();
    
    if (dreams.length === 0 || users.length === 0) {
      console.log('❌ 没有找到梦境或用户数据，请先运行 init-db 脚本');
      return;
    }

    console.log('💬 添加评论数据...');
    
    // 为每个梦境添加评论
    const commentsToInsert = [];
    for (let i = 0; i < dreams.length; i++) {
      const dream = dreams[i];
      const commentsForDream = MOCK_COMMENTS.slice(i * 2, (i + 1) * 2); // 每个梦境2条评论
      
      for (const comment of commentsForDream) {
        const randomUser = users[Math.floor(Math.random() * users.length)];
        commentsToInsert.push({
          content: comment.content,
          user: comment.user,
          userId: randomUser._id,
          avatar: comment.avatar,
          dreamId: dream._id,
          likes: comment.likes,
          createdAt: new Date(),
          updatedAt: new Date()
        });
      }
    }

    // 插入评论
    if (commentsToInsert.length > 0) {
      const result = await db.collection('comments').insertMany(commentsToInsert);
      console.log(`✅ 成功添加了 ${result.insertedCount} 条评论`);
    }

    // 更新梦境的评论数量
    for (const dream of dreams) {
      const commentCount = await db.collection('comments').countDocuments({ dreamId: dream._id });
      await db.collection('dreams').updateOne(
        { _id: dream._id },
        { $set: { comments: commentCount } }
      );
    }
    console.log('✅ 更新了梦境的评论数量');

    console.log('\n🎉 评论数据添加完成！');

  } catch (error) {
    console.error('❌ 添加评论失败:', error);
    process.exit(1);
  } finally {
    await client.close();
    console.log('\n🔌 数据库连接已关闭');
  }
}

// 如果直接运行此脚本，则执行
if (require.main === module) {
  addComments();
}

module.exports = { addComments };
