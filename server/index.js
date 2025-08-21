import express from 'express'
import cors from 'cors'
import path from 'path'
import { fileURLToPath } from 'url'
import mongoose from 'mongoose'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
const PORT = process.env.PORT || 3001
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/starry-dream-app'

// 数据模型
const dreamSchema = new mongoose.Schema({
  title: String,
  description: String,
  content: String,
  images: [String],
  tags: [String],
  author: String,
  authorId: {
    _id: String,
    username: String,
    avatar: String
  },
  interpretation: String,
  isFollowing: Boolean,
  likes: Number,
  comments: Number,
  createdAt: Date,
  updatedAt: Date
})

const userSchema = new mongoose.Schema({
  username: String,
  email: String,
  avatar: String,
  bio: String,
  followers: Number,
  following: Number,
  dreamCount: Number,
  isVip: Boolean,
  badges: [String],
  createdAt: Date
})

const musicSchema = new mongoose.Schema({
  title: String,
  artist: String,
  duration: String,
  cover: String,
  url: String,
  category: String,
  tags: [String],
  plays: Number,
  likes: Number,
  createdAt: Date
})

const sleepMasterSchema = new mongoose.Schema({
  name: String,
  avatar: String,
  rating: Number,
  price: String,
  specialty: String,
  bio: String,
  online: Boolean,
  totalSessions: Number,
  experience: String,
  tags: [String],
  createdAt: Date
})

const treeHoleSchema = new mongoose.Schema({
  content: String,
  userId: mongoose.Schema.Types.ObjectId,
  anonymous: Boolean,
  likes: Number,
  replies: Number,
  tags: [String],
  createdAt: Date
})

const commentSchema = new mongoose.Schema({
  dreamId: mongoose.Schema.Types.ObjectId,
  userId: mongoose.Schema.Types.ObjectId,
  content: String,
  likes: Number,
  replies: [{
    userId: mongoose.Schema.Types.ObjectId,
    content: String,
    createdAt: Date
  }],
  createdAt: Date
})

// 创建模型
const Dream = mongoose.model('Dream', dreamSchema)
const User = mongoose.model('User', userSchema)
const Music = mongoose.model('Music', musicSchema)
const SleepMaster = mongoose.model('SleepMaster', sleepMasterSchema)
const TreeHole = mongoose.model('TreeHole', treeHoleSchema)
const Comment = mongoose.model('Comment', commentSchema)

// 连接数据库
mongoose.connect(MONGODB_URI)
  .then(() => console.log('✅ MongoDB连接成功'))
  .catch(err => console.error('❌ MongoDB连接失败:', err))

// 中间件
app.use(cors())
app.use(express.json())
app.use(express.static(path.join(__dirname, '../dist')))

// 通用分页函数
const paginate = (page = 1, limit = 20) => {
  const skip = (page - 1) * limit
  return { skip, limit: parseInt(limit) }
}

// API 路由
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'API server is running' })
})

// 梦境相关API
app.get('/api/dreams', async (req, res) => {
  try {
    const { page = 1, limit = 20, search, tag } = req.query
    const { skip, limit: limitNum } = paginate(page, limit)

    let query = {}
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } }
      ]
    }
    if (tag) {
      query.tags = { $in: [tag] }
    }

    const dreams = await Dream.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum)

    const total = await Dream.countDocuments(query)

    res.json({
      success: true,
      dreams,
      pagination: {
        page: parseInt(page),
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum)
      }
    })
  } catch (error) {
    console.error('获取梦境失败:', error)
    res.status(500).json({ success: false, error: error.message })
  }
})

app.get('/api/dreams/:id', async (req, res) => {
  try {
    const dream = await Dream.findById(req.params.id)
    if (!dream) {
      return res.status(404).json({ success: false, error: '梦境不存在' })
    }
    res.json({ success: true, data: dream })
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// 用户相关API
app.get('/api/users', async (req, res) => {
  try {
    const { page = 1, limit = 20, search } = req.query
    const { skip, limit: limitNum } = paginate(page, limit)

    let query = {}
    if (search) {
      query.$or = [
        { username: { $regex: search, $options: 'i' } },
        { bio: { $regex: search, $options: 'i' } }
      ]
    }

    const users = await User.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum)

    const total = await User.countDocuments(query)

    res.json({
      success: true,
      data: users,
      pagination: {
        page: parseInt(page),
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum)
      }
    })
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// 音乐相关API
app.get('/api/music', async (req, res) => {
  try {
    const { page = 1, limit = 20, category, search } = req.query
    const { skip, limit: limitNum } = paginate(page, limit)

    let query = {}
    if (category) {
      query.category = category
    }
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { artist: { $regex: search, $options: 'i' } }
      ]
    }

    const music = await Music.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum)

    const total = await Music.countDocuments(query)

    res.json({
      success: true,
      data: music,
      pagination: {
        page: parseInt(page),
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum)
      }
    })
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// 睡眠大师相关API
app.get('/api/sleep-masters', async (req, res) => {
  try {
    const { page = 1, limit = 20, online, specialty } = req.query
    const { skip, limit: limitNum } = paginate(page, limit)

    let query = {}
    if (online !== undefined) {
      query.online = online === 'true'
    }
    if (specialty) {
      query.specialty = specialty
    }

    const masters = await SleepMaster.find(query)
      .sort({ rating: -1 })
      .skip(skip)
      .limit(limitNum)

    const total = await SleepMaster.countDocuments(query)

    res.json({
      success: true,
      data: masters,
      pagination: {
        page: parseInt(page),
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum)
      }
    })
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// 树洞相关API
app.get('/api/tree-hole', async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query
    const { skip, limit: limitNum } = paginate(page, limit)

    const messages = await TreeHole.find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .populate('userId', 'username avatar')

    const total = await TreeHole.countDocuments()

    res.json({
      success: true,
      data: { messages },
      pagination: {
        page: parseInt(page),
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum)
      }
    })
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// 评论相关API
app.get('/api/comments', async (req, res) => {
  try {
    const { dreamId, page = 1, limit = 20 } = req.query
    const { skip, limit: limitNum } = paginate(page, limit)

    let query = {}
    if (dreamId) {
      query.dreamId = dreamId
    }

    const comments = await Comment.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .populate('userId', 'username avatar')

    const total = await Comment.countDocuments(query)

    res.json({
      success: true,
      data: comments,
      pagination: {
        page: parseInt(page),
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum)
      }
    })
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// 统计API
app.get('/api/stats', async (req, res) => {
  try {
    const [dreamCount, userCount, musicCount, masterCount, messageCount, commentCount] = await Promise.all([
      Dream.countDocuments(),
      User.countDocuments(),
      Music.countDocuments(),
      SleepMaster.countDocuments(),
      TreeHole.countDocuments(),
      Comment.countDocuments()
    ])

    res.json({
      success: true,
      data: {
        dreams: dreamCount,
        users: userCount,
        music: musicCount,
        masters: masterCount,
        messages: messageCount,
        comments: commentCount
      }
    })
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// 处理所有其他路由，返回React应用
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../dist/index.html'))
})

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server is running on http://0.0.0.0:${PORT}`)
  console.log(`🌐 Server accessible from network on port ${PORT}`)
})
