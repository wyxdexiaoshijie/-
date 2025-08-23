import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import DreamVideo from '@/lib/models/DreamVideo';

// 获取单个梦境视频
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();

    const dreamVideo = await DreamVideo.findById(params.id)
      .populate('userId', 'username avatar');

    if (!dreamVideo) {
      return NextResponse.json(
        { success: false, error: '梦境视频不存在' },
        { status: 404 }
      );
    }

    // 增加浏览次数
    await DreamVideo.findByIdAndUpdate(params.id, { $inc: { views: 1 } });

    return NextResponse.json({
      success: true,
      data: dreamVideo
    });

  } catch (error) {
    console.error('获取梦境视频失败:', error);
    return NextResponse.json(
      { success: false, error: '获取梦境视频失败' },
      { status: 500 }
    );
  }
}

// 更新梦境视频
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();

    const body = await request.json();
    const {
      status,
      videoUrl,
      thumbnailUrl,
      errorMessage,
      generationTime,
      fileSize,
      duration,
      tags,
      isPublic
    } = body;

    const updateData: any = {};

    if (status) updateData.status = status;
    if (videoUrl) updateData.videoUrl = videoUrl;
    if (thumbnailUrl) updateData.thumbnailUrl = thumbnailUrl;
    if (errorMessage) updateData.errorMessage = errorMessage;
    if (generationTime !== undefined) updateData.generationTime = generationTime;
    if (fileSize !== undefined) updateData.fileSize = fileSize;
    if (duration !== undefined) updateData.duration = duration;
    if (tags) updateData.tags = tags;
    if (isPublic !== undefined) updateData.isPublic = isPublic;

    const updatedDreamVideo = await DreamVideo.findByIdAndUpdate(
      params.id,
      updateData,
      { new: true }
    ).populate('userId', 'username avatar');

    if (!updatedDreamVideo) {
      return NextResponse.json(
        { success: false, error: '梦境视频不存在' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: updatedDreamVideo,
      message: '梦境视频更新成功'
    });

  } catch (error) {
    console.error('更新梦境视频失败:', error);
    return NextResponse.json(
      { success: false, error: '更新梦境视频失败' },
      { status: 500 }
    );
  }
}

// 删除梦境视频
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();

    const deletedDreamVideo = await DreamVideo.findByIdAndDelete(params.id);

    if (!deletedDreamVideo) {
      return NextResponse.json(
        { success: false, error: '梦境视频不存在' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: '梦境视频删除成功'
    });

  } catch (error) {
    console.error('删除梦境视频失败:', error);
    return NextResponse.json(
      { success: false, error: '删除梦境视频失败' },
      { status: 500 }
    );
  }
}
