import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import ChatHistory from '@/lib/models/ChatHistory';

// 获取单个聊天记录
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();

    const chatHistory = await ChatHistory.findById(params.id)
      .populate('userId', 'username avatar');

    if (!chatHistory) {
      return NextResponse.json(
        { success: false, error: '聊天记录不存在' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: chatHistory
    });

  } catch (error) {
    console.error('获取聊天记录失败:', error);
    return NextResponse.json(
      { success: false, error: '获取聊天记录失败' },
      { status: 500 }
    );
  }
}

// 更新聊天记录
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();

    const body = await request.json();
    const { messages, endTime, title } = body;

    const updateData: any = {};

    if (messages) {
      updateData.messages = messages;
    }

    if (endTime) {
      updateData.endTime = new Date(endTime);

      // 重新计算聊天时长
      const chatHistory = await ChatHistory.findById(params.id);
      if (chatHistory && chatHistory.startTime) {
        updateData.duration = Math.floor(
          (new Date(endTime).getTime() - chatHistory.startTime.getTime()) / 1000
        );
      }
    }

    if (title) {
      updateData.title = title;
    }

    const updatedChatHistory = await ChatHistory.findByIdAndUpdate(
      params.id,
      updateData,
      { new: true }
    ).populate('userId', 'username avatar');

    if (!updatedChatHistory) {
      return NextResponse.json(
        { success: false, error: '聊天记录不存在' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: updatedChatHistory,
      message: '聊天记录更新成功'
    });

  } catch (error) {
    console.error('更新聊天记录失败:', error);
    return NextResponse.json(
      { success: false, error: '更新聊天记录失败' },
      { status: 500 }
    );
  }
}

// 删除聊天记录
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();

    const deletedChatHistory = await ChatHistory.findByIdAndDelete(params.id);

    if (!deletedChatHistory) {
      return NextResponse.json(
        { success: false, error: '聊天记录不存在' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: '聊天记录删除成功'
    });

  } catch (error) {
    console.error('删除聊天记录失败:', error);
    return NextResponse.json(
      { success: false, error: '删除聊天记录失败' },
      { status: 500 }
    );
  }
}
