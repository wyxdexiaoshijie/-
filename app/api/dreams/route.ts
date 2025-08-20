import { NextRequest, NextResponse } from 'next/server';
import { MongoClient } from 'mongodb';

// MongoDB 连接配置
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/starry-dream-app';

// GET /api/dreams - 获取梦境列表
export async function GET(request: NextRequest) {
  const client = new MongoClient(MONGODB_URI);
  
  try {
    await client.connect();
    const db = client.db();
    
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const search = searchParams.get('search') || '';
    const tag = searchParams.get('tag') || '';
    
    const skip = (page - 1) * limit;
    
    let query: any = {};
    
    if (search) {
      query.$text = { $search: search };
    }
    
    if (tag) {
      query.tags = tag;
    }
    
    const [dreams, total] = await Promise.all([
      db.collection('dreams')
        .find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .toArray(),
      db.collection('dreams').countDocuments(query)
    ]);
    
    // 为每个梦境添加用户信息
    const dreamsWithUsers = await Promise.all(
      dreams.map(async (dream) => {
        if (dream.authorId) {
          const user = await db.collection('users').findOne(
            { _id: dream.authorId },
            { projection: { username: 1, avatar: 1 } }
          );
          return {
            ...dream,
            authorId: user ? {
              _id: user._id,
              username: user.username,
              avatar: user.avatar
            } : null
          };
        }
        return dream;
      })
    );
    
    return NextResponse.json({
      success: true,
      data: dreamsWithUsers,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('获取梦境列表失败:', error);
    return NextResponse.json(
      { success: false, message: '获取梦境列表失败' },
      { status: 500 }
    );
  } finally {
    await client.close();
  }
}

// POST /api/dreams - 创建新梦境
export async function POST(request: NextRequest) {
  const client = new MongoClient(MONGODB_URI);
  
  try {
    await client.connect();
    const db = client.db();
    
    const body = await request.json();
    const { title, images, description, content, tags, interpretation, author, authorId } = body;
    
    if (!title || !description || !content || !author || !authorId) {
      return NextResponse.json(
        { success: false, message: '缺少必要字段' },
        { status: 400 }
      );
    }
    
    const dream = {
      title,
      images: images || [],
      description,
      content,
      tags: tags || [],
      interpretation,
      author,
      authorId,
      likes: 0,
      comments: 0,
      isFollowing: false,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    const result = await db.collection('dreams').insertOne(dream);
    const insertedDream = await db.collection('dreams').findOne({ _id: result.insertedId });
    
    return NextResponse.json({
      success: true,
      data: insertedDream,
      message: '梦境创建成功'
    }, { status: 201 });
  } catch (error) {
    console.error('创建梦境失败:', error);
    return NextResponse.json(
      { success: false, message: '创建梦境失败' },
      { status: 500 }
    );
  } finally {
    await client.close();
  }
}
