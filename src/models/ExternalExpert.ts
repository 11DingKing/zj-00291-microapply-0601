import mongoose, { Document, Schema } from "mongoose";
import { IExternalExpert } from "../types";

export interface IExternalExpertDocument extends IExternalExpert, Document {}

const ExternalExpertSchema: Schema = new Schema({
  name: {
    type: String,
    required: [true, "专家姓名不能为空"],
    trim: true,
  },
  title: {
    type: String,
    required: [true, "专家职称不能为空"],
    trim: true,
  },
  organization: {
    type: String,
    required: [true, "所属单位不能为空"],
    trim: true,
  },
  field: {
    type: String,
    required: [true, "研究领域不能为空"],
    trim: true,
  },
  email: {
    type: String,
    trim: true,
    lowercase: true,
  },
  phone: {
    type: String,
    trim: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

ExternalExpertSchema.index({ name: 1, organization: 1 }, { unique: true });
ExternalExpertSchema.index({ field: 1 });

export const ExternalExpert = mongoose.model<IExternalExpertDocument>(
  "ExternalExpert",
  ExternalExpertSchema,
);
