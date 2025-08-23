import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import DreamVideo from '@/lib/models/DreamVideo';
import User from '@/lib/models/User';

// 获取梦境视频列表
export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const status = searchParams.get('status');
    const isPublic = searchParams.get('isPublic');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const sortBy = searchParams.get('sortBy') || 'createdAt';
    const sortOrder = searchParams.get('sortOrder') || 'desc';
    const skip = (page - 1) * limit;

    // 构建查询条件
    const query: any = {};
    if (userId) {
      query.userId = userId;
    }
    if (status) {
      query.status = status;
    }
    if (isPublic !== null) {
      query.isPublic = isPublic === 'true';
    }

    // 构建排序条件
    const sortOptions: any = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // 查询梦境视频
    const dreamVideos = await DreamVideo.find(query)
      .populate('userId', 'username avatar')
      .sort(sortOptions)
      .skip(skip)
      .limit(limit);

    // 获取总数
    const total = await DreamVideo.countDocuments(query);

    return NextResponse.json({
      success: true,
      data: dreamVideos,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('获取梦境视频失败:', error);
    return NextResponse.json(
      { success: false, error: '获取梦境视频失败' },
      { status: 500 }
    );
  }
}

// 创建新的梦境视频记录
export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();
    const {
      userId,
      username,
      dreamContent,
      dreamTitle,
      generationParams,
      tags = [],
      isPublic = true
    } = body;

    // 验证必填字段
    if (!userId || !username || !dreamContent || !dreamTitle) {
      return NextResponse.json(
        { success: false, error: '缺少必填字段' },
        { status: 400 }
      );
    }

    // 验证用户是否存在
    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json(
        { success: false, error: '用户不存在' },
        { status: 404 }
      );
    }

    // 创建梦境视频记录
    const dreamVideo = new DreamVideo({
      userId,
      username,
      dreamContent,
      dreamTitle,
      generationParams: {
        model: generationParams?.model || 'sora',
        prompt: generationParams?.prompt || dreamContent,
        duration: generationParams?.duration || 10,
        resolution: generationParams?.resolution || '1280x720'
      },
      tags,
      isPublic,
      status: 'pending'
    });

    await dreamVideo.save();

    return NextResponse.json({
      success: true,
      data: dreamVideo,
      message: '梦境视频记录创建成功'
    });

  } catch (error) {
    console.error('创建梦境视频记录失败:', error);
    return NextResponse.json(
      { success: false, error: '创建梦境视频记录失败' },
      { status: 500 }
    );
  }
}
