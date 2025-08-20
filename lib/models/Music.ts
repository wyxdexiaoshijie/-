import mongoose, { Schema, Document } from 'mongoose';

export interface IMusic extends Document {
  title: string;
  artist: string;
  duration: string;
  cover: string;
  url: string;
  category: string;
  playCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const MusicSchema: Schema = new Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  artist: {
    type: String,
    required: true,
    trim: true
  },
  duration: {
    type: String,
    required: true
  },
  cover: {
    type: String,
    required: true
  },
  url: {
    type: String,
    required: true
  },
  category: {
    type: String,
    enum: ['冥想', '助眠', '自然', '轻音乐'],
    default: '助眠'
  },
  playCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// 创建索引
MusicSchema.index({ title: 'text', artist: 'text' });
MusicSchema.index({ category: 1 });
MusicSchema.index({ playCount: -1 });

export default mongoose.models.Music || mongoose.model<IMusic>('Music', MusicSchema);
