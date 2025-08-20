import { NextRequest, NextResponse } from 'next/server';
import { MongoClient } from 'mongodb';

// MongoDB 连接配置
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/starry-dream-app';

// GET /api/users - 获取用户列表
export async function GET(request: NextRequest) {
  const client = new MongoClient(MONGODB_URI);
  
  try {
    await client.connect();
    const db = client.db();
    
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const search = searchParams.get('search') || '';
    
    const skip = (page - 1) * limit;
    
    let query: any = {};
    
    if (search) {
      query.username = { $regex: search, $options: 'i' };
    }
    
    const [users, total] = await Promise.all([
      db.collection('users')
        .find(query, { projection: { username: 1, avatar: 1, isVIP: 1, badges: 1 } })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .toArray(),
      db.collection('users').countDocuments(query)
    ]);
    
    return NextResponse.json({
      success: true,
      data: users,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('获取用户列表失败:', error);
    return NextResponse.json(
      { success: false, message: '获取用户列表失败' },
      { status: 500 }
    );
  } finally {
    await client.close();
  }
}

// POST /api/users - 创建新用户
export async function POST(request: NextRequest) {
  const client = new MongoClient(MONGODB_URI);
  
  try {
    await client.connect();
    const db = client.db();
    
    const body = await request.json();
    const { username, email, avatar } = body;
    
    if (!username || !email) {
      return NextResponse.json(
        { success: false, message: '缺少必要字段' },
        { status: 400 }
      );
    }
    
    // 检查用户名和邮箱是否已存在
    const existingUser = await db.collection('users').findOne({
      $or: [{ username }, { email }]
    });
    
    if (existingUser) {
      return NextResponse.json(
        { success: false, message: '用户名或邮箱已存在' },
        { status: 400 }
      );
    }
    
    const user = {
      username,
      email,
      avatar: avatar || '/placeholder-user.jpg',
      isVIP: false,
      badges: [],
      followers: [],
      following: [],
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    const result = await db.collection('users').insertOne(user);
    const insertedUser = await db.collection('users').findOne({ _id: result.insertedId });
    
    return NextResponse.json({
      success: true,
      data: insertedUser,
      message: '用户创建成功'
    }, { status: 201 });
  } catch (error) {
    console.error('创建用户失败:', error);
    return NextResponse.json(
      { success: false, message: '创建用户失败' },
      { status: 500 }
    );
  } finally {
    await client.close();
  }
}
