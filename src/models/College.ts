import mongoose, { Document, Schema } from 'mongoose';
import { ICollege } from '../types';

export interface ICollegeDocument extends ICollege, Document {}

const CollegeSchema: Schema = new Schema({
  code: {
    type: String,
    required: [true, '学院编码不能为空'],
    unique: true,
    trim: true
  },
  name: {
    type: String,
    required: [true, '学院名称不能为空'],
    trim: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

export const College = mongoose.model<ICollegeDocument>('College', CollegeSchema);
