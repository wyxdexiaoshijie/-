import express from 'express'
import cors from 'cors'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
const PORT = process.env.PORT || 3001

// 中间件
app.use(cors())
app.use(express.json())
app.use(express.static(path.join(__dirname, '../dist')))

// API 路由
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'API server is running' })
})

// 用户相关API
app.get('/api/users', (req, res) => {
  res.json({ users: [] })
})

// 梦境相关API
app.get('/api/dreams', (req, res) => {
  res.json({
    success: true,
    dreams: [
      {
        _id: "1",
        id: 1,
        title: "飞翔的梦",
        description: "我梦见自己在天空中自由飞翔，感受着无拘无束的快乐...",
        content: "我梦见自己在天空中自由飞翔，周围是蔚蓝的天空和洁白的云朵。我感受着风从身边掠过，心中充满了无比的自由和快乐。这种感觉是如此真实，仿佛我真的拥有了飞翔的能力。",
        images: [
          "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop",
          "https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?w=400&h=300&fit=crop"
        ],
        tags: ["飞行", "自由", "天空"],
        author: "梦想家小李",
        authorId: {
          _id: "user1",
          username: "梦想家小李",
          avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop&crop=face"
        },
        interpretation: "飞翔的梦境通常象征着对自由的渴望和摆脱束缚的愿望。",
        isFollowing: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        likes: 12,
        comments: 3
      },
      {
        _id: "2",
        id: 2,
        title: "神秘的森林",
        description: "走进了一片充满魔法的森林，遇见了奇妙的生物...",
        content: "我走进了一片神秘的森林，树木高耸入云，阳光透过树叶洒下斑驳的光影。在这里，我遇见了会说话的动物，看到了发光的花朵，整个森林都充满了魔法的气息。",
        images: [
          "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=400&h=300&fit=crop",
          "https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=400&h=300&fit=crop"
        ],
        tags: ["森林", "魔法", "神秘"],
        author: "森林探险者",
        authorId: {
          _id: "user2",
          username: "森林探险者",
          avatar: "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=100&h=100&fit=crop&crop=face"
        },
        interpretation: "森林梦境代表着内心深处的探索和对未知世界的好奇。",
        isFollowing: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        likes: 8,
        comments: 1
      },
      {
        _id: "3",
        id: 3,
        title: "海底世界",
        description: "潜入深海，发现了一个美丽的海底城市...",
        content: "我潜入了深蓝的海底，发现了一个美丽的海底城市。珊瑚礁五彩斑斓，鱼儿在其间穿梭，还有美人鱼在优雅地游泳。整个海底世界宁静而美丽。",
        images: [
          "https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=400&h=300&fit=crop",
          "https://images.unsplash.com/photo-1583212292454-1fe6229603b7?w=400&h=300&fit=crop"
        ],
        tags: ["海洋", "探索", "美人鱼"],
        author: "深海潜水员",
        authorId: {
          _id: "user3",
          username: "深海潜水员",
          avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face"
        },
        interpretation: "海底梦境象征着对内心深处情感的探索和潜意识的发现。",
        isFollowing: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        likes: 15,
        comments: 5
      }
    ]
  })
})

// 音乐相关API
app.get('/api/music', (req, res) => {
  res.json({ music: [] })
})

// 评论相关API
app.get('/api/comments', (req, res) => {
  res.json({ comments: [] })
})

// 睡眠大师相关API
app.get('/api/sleep-masters', (req, res) => {
  res.json({ masters: [] })
})

// 处理所有其他路由，返回React应用
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../dist/index.html'))
})

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`)
})
