import { NextRequest, NextResponse } from 'next/server';
import { MongoClient } from 'mongodb';

// MongoDB 连接配置
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/starry-dream-app';

// GET /api/music - 获取音乐列表
export async function GET(request: NextRequest) {
  const client = new MongoClient(MONGODB_URI);
  
  try {
    await client.connect();
    const db = client.db();
    
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const category = searchParams.get('category') || '';
    const search = searchParams.get('search') || '';
    
    const skip = (page - 1) * limit;
    
    let query: any = {};
    
    if (category) {
      query.category = category;
    }
    
    if (search) {
      query.$text = { $search: search };
    }
    
    const [music, total] = await Promise.all([
      db.collection('music')
        .find(query)
        .sort({ playCount: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .toArray(),
      db.collection('music').countDocuments(query)
    ]);
    
    return NextResponse.json({
      success: true,
      data: music,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('获取音乐列表失败:', error);
    return NextResponse.json(
      { success: false, message: '获取音乐列表失败' },
      { status: 500 }
    );
  } finally {
    await client.close();
  }
}

// POST /api/music - 创建新音乐
export async function POST(request: NextRequest) {
  const client = new MongoClient(MONGODB_URI);
  
  try {
    await client.connect();
    const db = client.db();
    
    const body = await request.json();
    const { title, artist, duration, cover, url, category } = body;
    
    if (!title || !artist || !duration || !cover || !url) {
      return NextResponse.json(
        { success: false, message: '缺少必要字段' },
        { status: 400 }
      );
    }
    
    const music = {
      title,
      artist,
      duration,
      cover,
      url,
      category: category || '助眠',
      playCount: 0,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    const result = await db.collection('music').insertOne(music);
    const insertedMusic = await db.collection('music').findOne({ _id: result.insertedId });
    
    return NextResponse.json({
      success: true,
      data: insertedMusic,
      message: '音乐创建成功'
    }, { status: 201 });
  } catch (error) {
    console.error('创建音乐失败:', error);
    return NextResponse.json(
      { success: false, message: '创建音乐失败' },
      { status: 500 }
    );
  } finally {
    await client.close();
  }
}
