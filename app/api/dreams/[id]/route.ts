import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Dream from '@/lib/models/Dream';

// GET /api/dreams/[id] - 获取单个梦境详情
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();
    
    const dream = await Dream.findById(params.id)
      .populate('authorId', 'username avatar');
    
    if (!dream) {
      return NextResponse.json(
        { success: false, message: '梦境不存在' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      success: true,
      data: dream
    });
  } catch (error) {
    console.error('获取梦境详情失败:', error);
    return NextResponse.json(
      { success: false, message: '获取梦境详情失败' },
      { status: 500 }
    );
  }
}

// PUT /api/dreams/[id] - 更新梦境
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();
    
    const body = await request.json();
    const { title, images, description, content, tags, interpretation } = body;
    
    const dream = await Dream.findById(params.id);
    
    if (!dream) {
      return NextResponse.json(
        { success: false, message: '梦境不存在' },
        { status: 404 }
      );
    }
    
    // 更新字段
    if (title) dream.title = title;
    if (images) dream.images = images;
    if (description) dream.description = description;
    if (content) dream.content = content;
    if (tags) dream.tags = tags;
    if (interpretation) dream.interpretation = interpretation;
    
    await dream.save();
    
    return NextResponse.json({
      success: true,
      data: dream,
      message: '梦境更新成功'
    });
  } catch (error) {
    console.error('更新梦境失败:', error);
    return NextResponse.json(
      { success: false, message: '更新梦境失败' },
      { status: 500 }
    );
  }
}

// DELETE /api/dreams/[id] - 删除梦境
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();
    
    const dream = await Dream.findByIdAndDelete(params.id);
    
    if (!dream) {
      return NextResponse.json(
        { success: false, message: '梦境不存在' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      success: true,
      message: '梦境删除成功'
    });
  } catch (error) {
    console.error('删除梦境失败:', error);
    return NextResponse.json(
      { success: false, message: '删除梦境失败' },
      { status: 500 }
    );
  }
}
