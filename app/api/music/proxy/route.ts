import { NextRequest, NextResponse } from 'next/server'

// POST /api/music/proxy - 代理外部音乐API请求
export async function POST(request: NextRequest) {
  try {
    const { category } = await request.json()

    if (!category) {
      return NextResponse.json({
        success: false,
        message: '缺少音乐分类参数'
      }, { status: 400 })
    }

    // 通过服务端代理请求外部API，避免CORS问题
    const externalApiUrl = `https://api.uomg.com/api/rand.music?sort=${encodeURIComponent(category)}&format=json`

    console.log(`🎵 代理请求${category}音乐...`)

    const response = await fetch(externalApiUrl, {
      method: 'GET',
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; StarryDreamApp/1.0)',
      },
      // 服务端请求不受CORS限制
    })

    if (!response.ok) {
      throw new Error(`外部API请求失败: ${response.status} ${response.statusText}`)
    }

    const data = await response.json()
    console.log(`✅ ${category}音乐代理请求成功`)

    // 转换数据格式
    if (data.code === 1 && data.data) {
      const musicData = {
        _id: `music_${category}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        title: data.data.name || '未知歌曲',
        artist: data.data.artistsname || '网易云音乐',
        duration: '3:30',
        cover: data.data.picurl || '/placeholder.svg?height=60&width=60&text=音乐',
        url: data.data.url || '',
        category: category,
        playCount: Math.floor(Math.random() * 100000),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }

      return NextResponse.json({
        success: true,
        data: musicData,
        message: '获取音乐成功'
      })
    }

    return NextResponse.json({
      success: false,
      message: '外部API返回数据格式错误'
    }, { status: 500 })

  } catch (error) {
    console.error('音乐代理请求失败:', error)

    // 返回默认音乐数据
    const defaultMusic = {
      _id: `default_music_${Date.now()}`,
      title: '推荐歌曲',
      artist: '网易云音乐',
      duration: '3:30',
      cover: '/placeholder.svg?height=60&width=60&text=音乐',
      url: '', // 空URL，使用模拟播放
      category: 'default',
      playCount: Math.floor(Math.random() * 100000),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    return NextResponse.json({
      success: true,
      data: defaultMusic,
      message: '使用默认音乐数据',
      fallback: true
    })
  }
}

// OPTIONS 请求处理（预检请求）
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  })
}
