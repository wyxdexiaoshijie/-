import mongoose, { Schema, Document } from 'mongoose';

export interface IBadge extends Document {
  name: string;
  icon: string;
  description: string;
  requirement: string;
  category: string;
  createdAt: Date;
  updatedAt: Date;
}

const BadgeSchema: Schema = new Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  icon: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true,
    maxlength: 200
  },
  requirement: {
    type: String,
    required: true,
    maxlength: 200
  },
  category: {
    type: String,
    enum: ['成就', '社交', '探索', 'VIP'],
    default: '成就'
  }
}, {
  timestamps: true
});

// 创建索引
BadgeSchema.index({ name: 1 });
BadgeSchema.index({ category: 1 });

export default mongoose.models.Badge || mongoose.model<IBadge>('Badge', BadgeSchema);
