const fs = require('fs')
const path = require('path')

// 测试音乐下载功能
async function testMusicDownload() {
  console.log('🎵 开始测试音乐下载功能...')

  try {
    // 1. 测试获取下载状态
    console.log('\n📊 测试获取下载状态...')
    const statsResponse = await fetch('http://localhost:3000/api/music/download')
    const statsData = await statsResponse.json()

    if (statsData.success) {
      console.log('✅ 获取下载状态成功')
      console.log(`   本地文件数: ${statsData.data.stats.totalFiles}`)
      console.log(`   总大小: ${statsData.data.stats.totalSizeMB} MB`)

      if (statsData.data.localFiles.length > 0) {
        console.log('   本地文件列表:')
        statsData.data.localFiles.forEach((file, index) => {
          console.log(`     ${index + 1}. ${file.fileName} (${file.sizeMB} MB)`)
        })
      }
    } else {
      console.log('❌ 获取下载状态失败:', statsData.message)
    }

    // 2. 测试下载音乐（如果本地文件少于3个）
    if (statsData.success && statsData.data.stats.totalFiles < 3) {
      console.log('\n⬇️ 测试下载音乐...')

      const downloadResponse = await fetch('http://localhost:3000/api/music/download', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          action: 'download-all',
          concurrency: 2
        })
      })

      const downloadData = await downloadResponse.json()

      if (downloadData.success) {
        console.log('✅ 音乐下载完成')
        console.log(`   成功: ${downloadData.data.success}`)
        console.log(`   失败: ${downloadData.data.failed}`)
        console.log(`   总计: ${downloadData.data.total}`)

        console.log('   下载结果:')
        downloadData.data.results.forEach((result, index) => {
          const status = result.success ? '✅' : '❌'
          console.log(`     ${status} ${result.title} - ${result.artist}`)
          if (result.localPath) {
            console.log(`        本地路径: ${result.localPath}`)
          }
        })
      } else {
        console.log('❌ 音乐下载失败:', downloadData.message)
      }
    } else {
      console.log('\n⏭️ 跳过下载测试（已有足够的本地文件）')
    }

    // 3. 再次检查下载状态
    console.log('\n📊 再次检查下载状态...')
    const finalStatsResponse = await fetch('http://localhost:3000/api/music/download')
    const finalStatsData = await finalStatsResponse.json()

    if (finalStatsData.success) {
      console.log('✅ 最终状态检查成功')
      console.log(`   本地文件数: ${finalStatsData.data.stats.totalFiles}`)
      console.log(`   总大小: ${finalStatsData.data.stats.totalSizeMB} MB`)
    }

    // 4. 检查实际文件系统
    console.log('\n📁 检查实际文件系统...')
    const musicDir = path.join(process.cwd(), 'public', 'music')
    const coversDir = path.join(process.cwd(), 'public', 'music', 'covers')

    if (fs.existsSync(musicDir)) {
      const musicFiles = fs.readdirSync(musicDir)
        .filter(file => ['.mp3', '.wav', '.m4a', '.ogg', '.flac'].includes(path.extname(file).toLowerCase()))

      console.log(`✅ 音乐目录存在，包含 ${musicFiles.length} 个音乐文件`)
      musicFiles.forEach((file, index) => {
        const filePath = path.join(musicDir, file)
        const stats = fs.statSync(filePath)
        const sizeMB = (stats.size / 1024 / 1024).toFixed(2)
        console.log(`   ${index + 1}. ${file} (${sizeMB} MB)`)
      })
    } else {
      console.log('⚠️ 音乐目录不存在')
    }

    if (fs.existsSync(coversDir)) {
      const coverFiles = fs.readdirSync(coversDir)
        .filter(file => ['.jpg', '.jpeg', '.png', '.webp'].includes(path.extname(file).toLowerCase()))

      console.log(`✅ 封面目录存在，包含 ${coverFiles.length} 个封面文件`)
    } else {
      console.log('⚠️ 封面目录不存在')
    }

    console.log('\n🎉 音乐下载功能测试完成！')

  } catch (error) {
    console.error('❌ 测试过程中发生错误:', error)
  }
}

// 运行测试
if (require.main === module) {
  testMusicDownload()
}

module.exports = { testMusicDownload }
