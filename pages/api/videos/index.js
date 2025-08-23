import { videoAPI } from '../../../lib/services/apiService';
import connectDB from '../../../lib/mongodb';

export default async function handler(req, res) {
  await connectDB();

  const { method } = req;

  switch (method) {
    case 'GET':
      return handleGetVideos(req, res);
    case 'POST':
      return handleCreateVideo(req, res);
    default:
      res.setHeader('Allow', ['GET', 'POST']);
      return res.status(405).json({ success: false, error: `Method ${method} Not Allowed` });
  }
}

/**
 * 获取视频列表
 * GET /api/videos?type=public&category=梦境科普&page=1&limit=10
 * GET /api/videos?type=user&userId=xxx&page=1&limit=20
 * GET /api/videos?type=dream&dreamId=xxx
 */
async function handleGetVideos(req, res) {
  try {
    const { type = 'public', category, page = 1, limit = 10, userId, dreamId } = req.query;

    let result;

    switch (type) {
      case 'public':
        result = await videoAPI.getPublicVideos(
          category,
          parseInt(page),
          parseInt(limit)
        );
        break;

      case 'user':
        if (!userId) {
          return res.status(400).json({
            success: false,
            error: '缺少用户ID参数'
          });
        }
        result = await videoAPI.getUserVideos(
          userId,
          parseInt(page),
          parseInt(limit)
        );
        break;

      case 'dream':
        if (!dreamId) {
          return res.status(400).json({
            success: false,
            error: '缺少梦境ID参数'
          });
        }
        result = await videoAPI.getDreamVideos(dreamId);
        break;

      default:
        return res.status(400).json({
          success: false,
          error: '无效的查询类型'
        });
    }

    return res.status(200).json(result);

  } catch (error) {
    console.error('获取视频列表失败:', error);
    return res.status(500).json({
      success: false,
      error: '服务器内部错误'
    });
  }
}

/**
 * 创建视频生成任务
 * POST /api/videos
 */
async function handleCreateVideo(req, res) {
  try {
    const { dreamId, userId, userName, generationParams = {} } = req.body;

    // 验证必需参数
    if (!dreamId || !userId || !userName) {
      return res.status(400).json({
        success: false,
        error: '缺少必需参数: dreamId, userId, userName'
      });
    }

    const result = await videoAPI.createVideoTask(
      dreamId,
      userId,
      userName,
      generationParams
    );

    const statusCode = result.success ? 201 : 400;
    return res.status(statusCode).json(result);

  } catch (error) {
    console.error('创建视频任务失败:', error);
    return res.status(500).json({
      success: false,
      error: '服务器内部错误'
    });
  }
}
