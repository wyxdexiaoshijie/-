import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import DreamVideo from '@/lib/models/DreamVideo';
import User from '@/lib/models/User';
import { submitVideoGeneration, waitForVideoGeneration } from '@/lib/services/videoService';
import { AI_MODEL } from '@/lib/constants';

// 生成梦境视频
export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();
    const {
      userId,
      username,
      dreamContent,
      dreamTitle,
      generationParams = {},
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

    // 构建视频生成提示词
    const videoPrompt = `基于以下梦境内容生成一个富有想象力的视频：

梦境内容：${dreamContent}

视频要求：
- 场景要体现梦境的奇幻和神秘感
- 色彩要丰富且富有层次
- 画面要流畅自然
- 时长约${generationParams.duration || 10}秒
- 风格要唯美梦幻`;

    // 创建梦境视频记录
    const dreamVideo = new DreamVideo({
      userId,
      username,
      dreamContent,
      dreamTitle,
      generationParams: {
        model: generationParams.model || 'sora',
        prompt: videoPrompt,
        duration: generationParams.duration || 10,
        resolution: generationParams.resolution || '480x480'
      },
      tags,
      isPublic,
      status: 'pending'
    });

    await dreamVideo.save();

    // 异步生成视频（不阻塞响应）
    generateVideoAsync(dreamVideo._id.toString(), videoPrompt);

    return NextResponse.json({
      success: true,
      data: dreamVideo,
      message: '梦境视频生成任务已创建，正在处理中...'
    });

  } catch (error) {
    console.error('创建梦境视频生成任务失败:', error);
    return NextResponse.json(
      { success: false, error: '创建梦境视频生成任务失败' },
      { status: 500 }
    );
  }
}

// 异步生成视频的函数
async function generateVideoAsync(dreamVideoId: string, prompt: string) {
  const startTime = Date.now();

  try {
    // 更新状态为生成中
    await DreamVideo.findByIdAndUpdate(dreamVideoId, {
      status: 'generating'
    });

    console.log(`开始生成梦境视频，ID: ${dreamVideoId}`);

    // 提交视频生成任务
    const submitResult = await submitVideoGeneration({
      prompt: prompt,
      model: AI_MODEL.SORA
    });

    if (!submitResult.success) {
      throw new Error(submitResult.error || '视频生成任务提交失败');
    }

    if (!submitResult.taskId) {
      throw new Error('无法获取任务ID');
    }

    console.log(`视频生成任务已提交，任务ID: ${submitResult.taskId}`);

    // 等待视频生成完成
    const videoResult = await waitForVideoGeneration(submitResult.taskId, AI_MODEL.SORA);

    if (videoResult.success && videoResult.status === 'completed' && videoResult.videoUrl) {
      const generationTime = Math.floor((Date.now() - startTime) / 1000);

      // 更新视频记录
      await DreamVideo.findByIdAndUpdate(dreamVideoId, {
        status: 'completed',
        videoUrl: videoResult.videoUrl,
        generationTime: generationTime
      });

      console.log(`梦境视频生成完成，ID: ${dreamVideoId}, URL: ${videoResult.videoUrl}`);
    } else {
      throw new Error(videoResult.error || '视频生成失败');
    }

  } catch (error) {
    console.error(`梦境视频生成失败，ID: ${dreamVideoId}`, error);

    const generationTime = Math.floor((Date.now() - startTime) / 1000);

    // 更新状态为失败
    await DreamVideo.findByIdAndUpdate(dreamVideoId, {
      status: 'failed',
      errorMessage: error instanceof Error ? error.message : '未知错误',
      generationTime: generationTime
    });
  }
}
