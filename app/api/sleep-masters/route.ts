import { NextRequest, NextResponse } from 'next/server';
import { MongoClient } from 'mongodb';

// MongoDB 连接配置
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/starry-dream-app';

// GET /api/sleep-masters - 获取助眠师列表
export async function GET(request: NextRequest) {
  const client = new MongoClient(MONGODB_URI);
  
  try {
    await client.connect();
    const db = client.db();
    
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const online = searchParams.get('online');
    const specialty = searchParams.get('specialty') || '';
    const search = searchParams.get('search') || '';
    
    const skip = (page - 1) * limit;
    
    let query: any = {};
    
    if (online !== null) {
      query.online = online === 'true';
    }
    
    if (specialty) {
      query.specialty = specialty;
    }
    
    if (search) {
      query.$text = { $search: search };
    }
    
    const [masters, total] = await Promise.all([
      db.collection('sleepmasters')
        .find(query)
        .sort({ rating: -1, online: -1 })
        .skip(skip)
        .limit(limit)
        .toArray(),
      db.collection('sleepmasters').countDocuments(query)
    ]);
    
    return NextResponse.json({
      success: true,
      data: masters,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('获取助眠师列表失败:', error);
    return NextResponse.json(
      { success: false, message: '获取助眠师列表失败' },
      { status: 500 }
    );
  } finally {
    await client.close();
  }
}

// POST /api/sleep-masters - 创建新助眠师
export async function POST(request: NextRequest) {
  const client = new MongoClient(MONGODB_URI);
  
  try {
    await client.connect();
    const db = client.db();
    
    const body = await request.json();
    const { name, avatar, rating, price, specialty, description, experience, languages, availableTime } = body;
    
    if (!name || !avatar || !price || !specialty) {
      return NextResponse.json(
        { success: false, message: '缺少必要字段' },
        { status: 400 }
      );
    }
    
    const master = {
      name,
      avatar,
      rating: rating || 0,
      price,
      specialty,
      description,
      experience: experience || 0,
      languages: languages || [],
      availableTime: availableTime || [],
      online: false,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    const result = await db.collection('sleepmasters').insertOne(master);
    const insertedMaster = await db.collection('sleepmasters').findOne({ _id: result.insertedId });
    
    return NextResponse.json({
      success: true,
      data: insertedMaster,
      message: '助眠师创建成功'
    }, { status: 201 });
  } catch (error) {
    console.error('创建助眠师失败:', error);
    return NextResponse.json(
      { success: false, message: '创建助眠师失败' },
      { status: 500 }
    );
  } finally {
    await client.close();
  }
}
