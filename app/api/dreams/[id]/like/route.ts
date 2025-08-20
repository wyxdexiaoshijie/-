import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Dream from '@/lib/models/Dream';

// POST /api/dreams/[id]/like - 点赞/取消点赞梦境
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();
    
    const body = await request.json();
    const { action } = body; // 'like' 或 'unlike'
    
    if (!['like', 'unlike'].includes(action)) {
      return NextResponse.json(
        { success: false, message: '无效的操作' },
        { status: 400 }
      );
    }
    
    const dream = await Dream.findById(params.id);
    
    if (!dream) {
      return NextResponse.json(
        { success: false, message: '梦境不存在' },
        { status: 404 }
      );
    }
    
    if (action === 'like') {
      dream.likes += 1;
    } else {
      dream.likes = Math.max(0, dream.likes - 1);
    }
    
    await dream.save();
    
    return NextResponse.json({
      success: true,
      data: { likes: dream.likes },
      message: action === 'like' ? '点赞成功' : '取消点赞成功'
    });
  } catch (error) {
    console.error('操作点赞失败:', error);
    return NextResponse.json(
      { success: false, message: '操作点赞失败' },
      { status: 500 }
    );
  }
}
