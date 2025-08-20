#!/usr/bin/env node

/**
 * 数据库状态检查脚本
 */

const { MongoClient } = require('mongodb');

async function checkDatabaseStatus() {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/starry-dream-app';
  const client = new MongoClient(uri);

  try {
    console.log('🔌 连接到 MongoDB...');
    await client.connect();
    console.log('✅ 数据库连接成功');

    const db = client.db();
    
    console.log('\n📊 数据库状态报告');
    console.log('==================');
    
    // 检查集合
    const collections = await db.listCollections().toArray();
    console.log(`\n📁 集合数量: ${collections.length}`);
    
    for (const collection of collections) {
      const count = await db.collection(collection.name).countDocuments();
      console.log(`   - ${collection.name}: ${count} 条记录`);
    }
    
    // 检查梦境数据
    console.log('\n💭 梦境数据统计:');
    const dreams = await db.collection('dreams').find({}).toArray();
    console.log(`   - 总梦境数: ${dreams.length}`);
    
    if (dreams.length > 0) {
      const totalLikes = dreams.reduce((sum, dream) => sum + (dream.likes || 0), 0);
      const totalComments = dreams.reduce((sum, dream) => sum + (dream.comments || 0), 0);
      console.log(`   - 总点赞数: ${totalLikes}`);
      console.log(`   - 总评论数: ${totalComments}`);
      console.log(`   - 平均点赞数: ${(totalLikes / dreams.length).toFixed(1)}`);
      console.log(`   - 平均评论数: ${(totalComments / dreams.length).toFixed(1)}`);
    }
    
    // 检查用户数据
    console.log('\n👥 用户数据统计:');
    const users = await db.collection('users').find({}).toArray();
    console.log(`   - 总用户数: ${users.length}`);
    
    if (users.length > 0) {
      const vipUsers = users.filter(user => user.isVIP).length;
      console.log(`   - VIP用户数: ${vipUsers}`);
      console.log(`   - 普通用户数: ${users.length - vipUsers}`);
    }
    
    // 检查评论数据
    console.log('\n💬 评论数据统计:');
    const comments = await db.collection('comments').find({}).toArray();
    console.log(`   - 总评论数: ${comments.length}`);
    
    if (comments.length > 0) {
      const totalCommentLikes = comments.reduce((sum, comment) => sum + (comment.likes || 0), 0);
      console.log(`   - 总评论点赞数: ${totalCommentLikes}`);
      console.log(`   - 平均评论点赞数: ${(totalCommentLikes / comments.length).toFixed(1)}`);
    }
    
    // 检查音乐数据
    console.log('\n🎵 音乐数据统计:');
    const music = await db.collection('music').find({}).toArray();
    console.log(`   - 总音乐数: ${music.length}`);
    
    if (music.length > 0) {
      const categories = [...new Set(music.map(item => item.category))];
      console.log(`   - 音乐分类: ${categories.join(', ')}`);
      const totalPlayCount = music.reduce((sum, item) => sum + (item.playCount || 0), 0);
      console.log(`   - 总播放次数: ${totalPlayCount}`);
    }
    
    // 检查助眠师数据
    console.log('\n🧘 助眠师数据统计:');
    const sleepMasters = await db.collection('sleepmasters').find({}).toArray();
    console.log(`   - 总助眠师数: ${sleepMasters.length}`);
    
    if (sleepMasters.length > 0) {
      const onlineMasters = sleepMasters.filter(master => master.online).length;
      console.log(`   - 在线助眠师数: ${onlineMasters}`);
      console.log(`   - 离线助眠师数: ${sleepMasters.length - onlineMasters}`);
      
      const avgRating = sleepMasters.reduce((sum, master) => sum + (master.rating || 0), 0) / sleepMasters.length;
      console.log(`   - 平均评分: ${avgRating.toFixed(1)}`);
    }
    
    // 检查徽章数据
    console.log('\n🏅 徽章数据统计:');
    const badges = await db.collection('badges').find({}).toArray();
    console.log(`   - 总徽章数: ${badges.length}`);
    
    if (badges.length > 0) {
      const categories = [...new Set(badges.map(badge => badge.category))];
      console.log(`   - 徽章分类: ${categories.join(', ')}`);
    }
    
    console.log('\n🎉 数据库状态检查完成！');

  } catch (error) {
    console.error('❌ 数据库状态检查失败:', error);
    process.exit(1);
  } finally {
    await client.close();
    console.log('\n🔌 数据库连接已关闭');
  }
}

// 如果直接运行此脚本，则执行
if (require.main === module) {
  checkDatabaseStatus();
}

module.exports = { checkDatabaseStatus };
