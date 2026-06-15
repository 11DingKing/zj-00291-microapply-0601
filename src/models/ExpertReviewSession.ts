import mongoose, { Document, Schema } from "mongoose";
import {
  IExpertReviewSession,
  ExpertReviewStatus,
  ScoringCriterionKey,
} from "../types";

export interface IExpertReviewSessionDocument
  extends IExpertReviewSession, Document {}

const ScoringCriterionSchema: Schema = new Schema(
  {
    key: {
      type: String,
      enum: Object.values(ScoringCriterionKey),
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    maxScore: {
      type: Number,
      required: true,
      min: [1, "最低分值不能少于1分"],
      max: [100, "最高分值不能超过100分"],
    },
    weight: {
      type: Number,
      required: true,
      min: [0, "权重不能小于0"],
      max: [1, "权重不能大于1"],
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { _id: false },
);

const SessionExpertSchema: Schema = new Schema(
  {
    expertId: {
      type: Schema.Types.ObjectId,
      ref: "ExternalExpert",
      required: true,
    },
    expertName: {
      type: String,
      required: true,
      trim: true,
    },
    expertTitle: {
      type: String,
      required: true,
      trim: true,
    },
    expertOrganization: {
      type: String,
      required: true,
      trim: true,
    },
    weight: {
      type: Number,
      required: true,
      min: [0, "专家权重不能小于0"],
      max: [1, "专家权重不能大于1"],
      default: 1,
    },
  },
  { _id: false },
);

const ExpertScoreItemSchema: Schema = new Schema(
  {
    criterionKey: {
      type: String,
      enum: Object.values(ScoringCriterionKey),
      required: true,
    },
    score: {
      type: Number,
      required: true,
      min: [0, "评分不能小于0"],
    },
    maxScore: {
      type: Number,
      required: true,
      min: [1, "满分不能小于1"],
    },
  },
  { _id: false },
);

const ExpertScoreSchema: Schema = new Schema(
  {
    expertId: {
      type: Schema.Types.ObjectId,
      ref: "ExternalExpert",
      required: true,
    },
    expertName: {
      type: String,
      required: true,
      trim: true,
    },
    expertTitle: {
      type: String,
      required: true,
      trim: true,
    },
    expertOrganization: {
      type: String,
      required: true,
      trim: true,
    },
    weight: {
      type: Number,
      required: true,
      min: [0, "专家权重不能小于0"],
      max: [1, "专家权重不能大于1"],
    },
    scoreItems: [ExpertScoreItemSchema],
    comment: {
      type: String,
      trim: true,
      default: "",
    },
    weightedScore: {
      type: Number,
      required: true,
      min: [0, "加权得分不能小于0"],
    },
    scoredAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false },
);

const ExpertReviewSessionSchema: Schema = new Schema(
  {
    microMajorId: {
      type: Schema.Types.ObjectId,
      ref: "MicroMajor",
      required: [true, "关联微专业ID不能为空"],
      index: true,
    },
    microMajorCode: {
      type: String,
      required: true,
      trim: true,
    },
    microMajorName: {
      type: String,
      required: true,
      trim: true,
    },
    sessionName: {
      type: String,
      required: [true, "论证场次名称不能为空"],
      trim: true,
    },
    sessionDate: {
      type: Date,
    },
    location: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: Object.values(ExpertReviewStatus),
      default: ExpertReviewStatus.DRAFT,
      required: true,
    },
    passThreshold: {
      type: Number,
      required: [true, "论证通过分数线不能为空"],
      min: [0, "分数线不能小于0"],
      max: [100, "分数线不能大于100"],
      default: 70,
    },
    criteria: [ScoringCriterionSchema],
    experts: [SessionExpertSchema],
    scores: [ExpertScoreSchema],
    totalWeightedScore: {
      type: Number,
      min: [0, "总分不能小于0"],
    },
    passed: {
      type: Boolean,
    },
    completedAt: {
      type: Date,
    },
    createdBy: {
      type: String,
      required: [true, "创建人不能为空"],
      trim: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: { createdAt: "createdAt", updatedAt: "updatedAt" },
  },
);

ExpertReviewSessionSchema.index({ microMajorId: 1, createdAt: -1 });
ExpertReviewSessionSchema.index({ status: 1 });
ExpertReviewSessionSchema.index({ completedAt: -1 });

export const ExpertReviewSession = mongoose.model<IExpertReviewSessionDocument>(
  "ExpertReviewSession",
  ExpertReviewSessionSchema,
);
