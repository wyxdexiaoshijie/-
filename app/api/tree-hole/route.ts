import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import TreeHoleMessage from '@/lib/models/TreeHoleMessage';

// 获取树洞消息列表
export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const mood = searchParams.get('mood');
    const tag = searchParams.get('tag');
    const search = searchParams.get('search');
    const skip = (page - 1) * limit;

    // 构建查询条件
    const query: any = {
      status: 'approved' // 只返回已审核通过的消息
    };

    if (mood) {
      query.mood = mood;
    }

    if (tag) {
      query.tags = { $in: [tag] };
    }

    if (search) {
      query.$text = { $search: search };
    }

    // 查询消息
    const messages = await TreeHoleMessage.find(query)
      .select('-authorId') // 不返回真实用户ID，保护隐私
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    // 获取总数
    const total = await TreeHoleMessage.countDocuments(query);

    // 格式化返回数据
    const formattedMessages = messages.map(message => ({
      id: message._id,
      content: message.content,
      authorName: message.authorName || '神秘朋友',
      likes: message.likes,
      replies: message.replies,
      mood: message.mood,
      tags: message.tags,
      time: formatTime(message.createdAt),
      createdAt: message.createdAt
    }));

    return NextResponse.json({
      success: true,
      data: formattedMessages,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('获取树洞消息失败:', error);
    return NextResponse.json(
      { success: false, error: '获取消息失败' },
      { status: 500 }
    );
  }
}

// 发布新的树洞消息
export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();
    const {
      content,
      authorId,
      authorName,
      isAnonymous = true,
      mood,
      tags = [],
      location
    } = body;

    // 验证必填字段
    if (!content || content.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: '消息内容不能为空' },
        { status: 400 }
      );
    }

    if (content.length > 500) {
      return NextResponse.json(
        { success: false, error: '消息内容不能超过500字符' },
        { status: 400 }
      );
    }

    // 创建新消息
    const newMessage = new TreeHoleMessage({
      content: content.trim(),
      authorId: isAnonymous ? undefined : authorId,
      authorName: isAnonymous ? (authorName || '匿名用户') : authorName,
      isAnonymous,
      mood,
      tags: Array.isArray(tags) ? tags.slice(0, 5) : [], // 最多5个标签
      location,
      status: 'approved' // 暂时自动审核通过，实际项目中可能需要人工审核
    });

    await newMessage.save();

    return NextResponse.json({
      success: true,
      data: {
        id: newMessage._id,
        content: newMessage.content,
        authorName: newMessage.authorName,
        mood: newMessage.mood,
        tags: newMessage.tags,
        time: formatTime(newMessage.createdAt),
        createdAt: newMessage.createdAt
      },
      message: '消息发布成功'
    });

  } catch (error) {
    console.error('发布树洞消息失败:', error);
    return NextResponse.json(
      { success: false, error: '发布消息失败' },
      { status: 500 }
    );
  }
}

// 格式化时间显示
function formatTime(date: Date): string {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / (1000 * 60));
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (minutes < 1) {
    return '刚刚';
  } else if (minutes < 60) {
    return `${minutes}分钟前`;
  } else if (hours < 24) {
    return `${hours}小时前`;
  } else if (days < 7) {
    return `${days}天前`;
  } else {
    return date.toLocaleDateString('zh-CN', {
      month: 'short',
      day: 'numeric'
    });
  }
}
