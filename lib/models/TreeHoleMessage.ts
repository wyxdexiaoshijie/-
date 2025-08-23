import mongoose, { Schema, Document } from 'mongoose';

export interface ITreeHoleMessage extends Document {
  content: string;
  authorId?: mongoose.Types.ObjectId; // 可选，支持匿名
  authorName?: string; // 匿名用户名
  likes: number;
  replies: number;
  isAnonymous: boolean;
  status: 'pending' | 'approved' | 'rejected'; // 审核状态
  tags: string[];
  location?: string; // 可选的地理位置
  mood?: 'happy' | 'sad' | 'anxious' | 'excited' | 'confused' | 'grateful' | 'lonely' | 'hopeful';
  createdAt: Date;
  updatedAt: Date;
}

const TreeHoleMessageSchema: Schema = new Schema({
  content: {
    type: String,
    required: true,
    maxlength: 500,
    trim: true
  },
  authorId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: false // 支持匿名发布
  },
  authorName: {
    type: String,
    maxlength: 50,
    default: '匿名用户'
  },
  likes: {
    type: Number,
    default: 0,
    min: 0
  },
  replies: {
    type: Number,
    default: 0,
    min: 0
  },
  isAnonymous: {
    type: Boolean,
    default: true
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  tags: [{
    type: String,
    maxlength: 20
  }],
  location: {
    type: String,
    maxlength: 100
  },
  mood: {
    type: String,
    enum: ['happy', 'sad', 'anxious', 'excited', 'confused', 'grateful', 'lonely', 'hopeful']
  }
}, {
  timestamps: true
});

// 创建索引
TreeHoleMessageSchema.index({ status: 1 });
TreeHoleMessageSchema.index({ createdAt: -1 });
TreeHoleMessageSchema.index({ likes: -1 });
TreeHoleMessageSchema.index({ mood: 1 });
TreeHoleMessageSchema.index({ tags: 1 });

// 文本搜索索引
TreeHoleMessageSchema.index({ content: 'text' });

export default mongoose.models.TreeHoleMessage || mongoose.model<ITreeHoleMessage>('TreeHoleMessage', TreeHoleMessageSchema);
