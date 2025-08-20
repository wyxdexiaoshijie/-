import { NextRequest, NextResponse } from 'next/server';
import { MongoClient, ObjectId } from 'mongodb';

// MongoDB 连接配置
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/starry-dream-app';

// GET /api/comments - 获取评论列表
export async function GET(request: NextRequest) {
  const client = new MongoClient(MONGODB_URI);
  
  try {
    await client.connect();
    const db = client.db();
    
    const { searchParams } = new URL(request.url);
    const dreamId = searchParams.get('dreamId');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    
    if (!dreamId) {
      return NextResponse.json(
        { success: false, message: '缺少梦境ID' },
        { status: 400 }
      );
    }
    
    const skip = (page - 1) * limit;
    
    // 转换dreamId为ObjectId
    let dreamIdObj;
    try {
      dreamIdObj = new ObjectId(dreamId);
    } catch (error) {
      return NextResponse.json(
        { success: false, message: '无效的梦境ID格式' },
        { status: 400 }
      );
    }
    
    const [comments, total] = await Promise.all([
      db.collection('comments')
        .find({ dreamId: dreamIdObj })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .toArray(),
      db.collection('comments').countDocuments({ dreamId: dreamIdObj })
    ]);
    
    // 为每个评论添加用户信息
    const commentsWithUsers = await Promise.all(
      comments.map(async (comment) => {
        if (comment.userId) {
          const user = await db.collection('users').findOne(
            { _id: comment.userId },
            { projection: { username: 1, avatar: 1 } }
          );
          return {
            ...comment,
            userId: user ? {
              _id: user._id,
              username: user.username,
              avatar: user.avatar
            } : null
          };
        }
        return comment;
      })
    );
    
    return NextResponse.json({
      success: true,
      data: commentsWithUsers,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('获取评论列表失败:', error);
    return NextResponse.json(
      { success: false, message: '获取评论列表失败' },
      { status: 500 }
    );
  } finally {
    await client.close();
  }
}

// POST /api/comments - 创建新评论
export async function POST(request: NextRequest) {
  const client = new MongoClient(MONGODB_URI);
  
  try {
    await client.connect();
    const db = client.db();
    
    const body = await request.json();
    const { content, user, userId, avatar, dreamId } = body;
    
    if (!content || !user || !userId || !avatar || !dreamId) {
      return NextResponse.json(
        { success: false, message: '缺少必要字段' },
        { status: 400 }
      );
    }
    
    // 转换ID为ObjectId
    let userIdObj, dreamIdObj;
    try {
      userIdObj = new ObjectId(userId);
      dreamIdObj = new ObjectId(dreamId);
    } catch (error) {
      return NextResponse.json(
        { success: false, message: '无效的ID格式' },
        { status: 400 }
      );
    }
    
    const comment = {
      content,
      user,
      userId: userIdObj,
      avatar,
      dreamId: dreamIdObj,
      likes: 0,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    const result = await db.collection('comments').insertOne(comment);
    const insertedComment = await db.collection('comments').findOne({ _id: result.insertedId });
    
    // 更新梦境的评论数量
    await db.collection('dreams').updateOne(
      { _id: dreamIdObj },
      { $inc: { comments: 1 } }
    );
    
    return NextResponse.json({
      success: true,
      data: insertedComment,
      message: '评论创建成功'
    }, { status: 201 });
  } catch (error) {
    console.error('创建评论失败:', error);
    return NextResponse.json(
      { success: false, message: '创建评论失败' },
      { status: 500 }
    );
  } finally {
    await client.close();
  }
}
