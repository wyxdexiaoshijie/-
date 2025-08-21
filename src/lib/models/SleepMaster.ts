import mongoose, { Schema, Document } from 'mongoose';

export interface ISleepMaster extends Document {
  name: string;
  avatar: string;
  rating: number;
  price: string;
  specialty: string;
  online: boolean;
  description: string;
  experience: number;
  languages: string[];
  availableTime: string[];
  createdAt: Date;
  updatedAt: Date;
}

const SleepMasterSchema: Schema = new Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  avatar: {
    type: String,
    required: true
  },
  rating: {
    type: Number,
    required: true,
    min: 0,
    max: 5,
    default: 0
  },
  price: {
    type: String,
    required: true
  },
  specialty: {
    type: String,
    required: true
  },
  online: {
    type: Boolean,
    default: false
  },
  description: {
    type: String,
    maxlength: 500
  },
  experience: {
    type: Number,
    default: 0
  },
  languages: [{
    type: String
  }],
  availableTime: [{
    type: String
  }]
}, {
  timestamps: true
});

// 创建索引
SleepMasterSchema.index({ name: 'text', specialty: 'text' });
SleepMasterSchema.index({ rating: -1 });
SleepMasterSchema.index({ online: 1 });

export default mongoose.models.SleepMaster || mongoose.model<ISleepMaster>('SleepMaster', SleepMasterSchema);
