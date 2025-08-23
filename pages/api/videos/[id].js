import { videoAPI } from '../../../lib/services/apiService';
import connectDB from '../../../lib/mongodb';

export default async function handler(req, res) {
  await connectDB();

  const { method, query: { id } } = req;

  if (!id) {
    return res.status(400).json({
      success: false,
      error: '缺少视频ID参数'
    });
  }

  switch (method) {
    case 'GET':
      return handleGetVideo(req, res, id);
    case 'PUT':
      return handleUpdateVideo(req, res, id);
    case 'DELETE':
      return handleDeleteVideo(req, res, id);
    default:
      res.setHeader('Allow', ['GET', 'PUT', 'DELETE']);
      return res.status(405).json({
        success: false,
        error: `Method ${method} Not Allowed`
      });
  }
}

/**
 * 获取单个视频详情
 * GET /api/videos/[id]
 */
async function handleGetVideo(req, res, videoId) {
  try {
    const { incrementView } = req.query;

    // 如果需要增加播放次数
    if (incrementView === 'true') {
      await videoAPI.incrementViewCount(videoId);
    }

    const result = await videoAPI.getVideo(videoId);

    const statusCode = result.success ? 200 : 404;
    return res.status(statusCode).json(result);

  } catch (error) {
    console.error('获取视频详情失败:', error);
    return res.status(500).json({
      success: false,
      error: '服务器内部错误'
    });
  }
}

/**
 * 更新视频信息
 * PUT /api/videos/[id]
 */
async function handleUpdateVideo(req, res, videoId) {
  try {
    const { status, videoUrl, thumbnailUrl, errorMessage, processingTime } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        error: '缺少状态参数'
      });
    }

    const additionalData = {};
    if (videoUrl) additionalData.videoUrl = videoUrl;
    if (thumbnailUrl) additionalData.thumbnailUrl = thumbnailUrl;
    if (errorMessage) additionalData.errorMessage = errorMessage;
    if (processingTime) additionalData.processingTime = processingTime;

    const result = await videoAPI.updateVideoStatus(
      videoId,
      status,
      additionalData
    );

    const statusCode = result.success ? 200 : 400;
    return res.status(statusCode).json(result);

  } catch (error) {
    console.error('更新视频失败:', error);
    return res.status(500).json({
      success: false,
      error: '服务器内部错误'
    });
  }
}

/**
 * 删除视频
 * DELETE /api/videos/[id]
 */
async function handleDeleteVideo(req, res, videoId) {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({
        success: false,
        error: '缺少用户ID参数'
      });
    }

    const result = await videoAPI.deleteVideo(videoId, userId);

    const statusCode = result.success ? 200 : 400;
    return res.status(statusCode).json(result);

  } catch (error) {
    console.error('删除视频失败:', error);
    return res.status(500).json({
      success: false,
      error: '服务器内部错误'
    });
  }
}
