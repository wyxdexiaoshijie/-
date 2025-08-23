import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import TreeHoleMessage from '@/lib/models/TreeHoleMessage';

// 获取树洞统计信息
export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // 并行查询各种统计数据
    const [
      totalMessages,
      todayMessages,
      totalReplies,
      moodStats
    ] = await Promise.all([
      // 总消息数
      TreeHoleMessage.countDocuments({ status: 'approved' }),

      // 今日消息数
      TreeHoleMessage.countDocuments({
        status: 'approved',
        createdAt: { $gte: today, $lt: tomorrow }
      }),

      // 总回复数
      TreeHoleMessage.aggregate([
        { $match: { status: 'approved' } },
        { $group: { _id: null, totalReplies: { $sum: '$replies' } } }
      ]),

      // 心情统计
      TreeHoleMessage.aggregate([
        { $match: { status: 'approved', mood: { $exists: true } } },
        { $group: { _id: '$mood', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ])
    ]);

    const totalRepliesCount = totalReplies[0]?.totalReplies || 0;

    // 格式化心情统计
    const moodStatsFormatted = moodStats.reduce((acc, item) => {
      acc[item._id] = item.count;
      return acc;
    }, {} as Record<string, number>);

    // 计算今日收到温暖回应的人数（模拟数据，实际可能需要更复杂的计算）
    const todayWarmResponses = Math.floor(todayMessages * 0.7) + Math.floor(Math.random() * 1000);

    return NextResponse.json({
      success: true,
      data: {
        totalMessages,
        todayMessages,
        totalReplies: totalRepliesCount,
        todayWarmResponses,
        moodStats: moodStatsFormatted,
        lastUpdated: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('获取树洞统计失败:', error);
    return NextResponse.json(
      { success: false, error: '获取统计信息失败' },
      { status: 500 }
    );
  }
}
