import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import ChatHistory from '@/lib/models/ChatHistory';
import User from '@/lib/models/User';

// 获取聊天记录列表
export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const chatType = searchParams.get('chatType');
    const chatId = searchParams.get('chatId'); // 新增：自定义聊天ID
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const skip = (page - 1) * limit;

    // 构建查询条件
    const query: any = {};
    if (userId) {
      query.userId = userId;
    }
    if (chatType) {
      query.chatType = chatType;
    }

    // 如果提供了自定义chatId，则精确匹配customChatId字段
    if (chatId) {
      query.customChatId = chatId;
    }

    // 查询聊天记录
    const chatHistories = await ChatHistory.find(query)
      .populate('userId', 'username avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    // 获取总数
    const total = await ChatHistory.countDocuments(query);

    return NextResponse.json({
      success: true,
      data: chatHistories,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('获取聊天记录失败:', error);
    return NextResponse.json(
      { success: false, error: '获取聊天记录失败' },
      { status: 500 }
    );
  }
}

// 创建新的聊天记录
export async function POST(request: NextRequest) {
  let body: any = {};
  try {
    await connectDB();

    body = await request.json();
    const { userId, username, chatType, title, customChatId, messages, startTime, endTime } = body;

    // 验证必填字段
    if (!userId || !username || !chatType || !title || !messages || !startTime) {
      return NextResponse.json(
        { success: false, error: '缺少必填字段' },
        { status: 400 }
      );
    }

    // 验证用户是否存在（可选，如果用户不存在也允许保存聊天记录）
    try {
      const user = await User.findById(userId);
      if (!user) {
        console.log(`用户 ${userId} 不存在，但仍然保存聊天记录`);
      }
    } catch (error) {
      console.log('用户验证失败，但仍然保存聊天记录:', error);
    }

    // 计算聊天时长
    let duration = 0;
    if (endTime) {
      duration = Math.floor((new Date(endTime).getTime() - new Date(startTime).getTime()) / 1000);
    }

    // 创建聊天记录
    const chatHistory = new ChatHistory({
      userId,
      username,
      chatType,
      title,
      customChatId,
      messages,
      startTime: new Date(startTime),
      endTime: endTime ? new Date(endTime) : undefined,
      duration
    });

    await chatHistory.save();

    return NextResponse.json({
      success: true,
      data: chatHistory,
      message: '聊天记录保存成功'
    });

  } catch (error) {
    console.error('保存聊天记录失败:', error);
    console.error('错误详情:', {
      message: error instanceof Error ? error.message : '未知错误',
      stack: error instanceof Error ? error.stack : '无堆栈信息',
      body: body
    });
    return NextResponse.json(
      {
        success: false,
        error: '保存聊天记录失败',
        details: error instanceof Error ? error.message : '未知错误'
      },
      { status: 500 }
    );
  }
}
