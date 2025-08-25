import { NextResponse } from 'next/server'
import { ServerMusicService } from '@/lib/services/serverMusicService'

// GET /api/music/local - 获取本地音乐数据
export async function GET() {
  try {
    // 获取音乐数据（优先本地文件）
    const musicData = await ServerMusicService.getMusicData()

    return NextResponse.json({
      success: true,
      data: musicData,
      message: `获取到 ${musicData.length} 首音乐`
    })

  } catch (error) {
    console.error('获取本地音乐失败:', error)
    return NextResponse.json({
      success: false,
      message: '获取本地音乐失败',
      error: error instanceof Error ? error.message : '未知错误'
    }, { status: 500 })
  }
}
