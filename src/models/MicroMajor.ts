import mongoose, { Document, Schema } from "mongoose";
import {
  IMicroMajor,
  ICourse,
  IReviewRecord,
  IRevisionRecord,
  MicroMajorStatus,
  ReviewLevel,
  ExpertReviewStatus,
  IExpertReviewSummary,
} from "../types";

export interface IMicroMajorDocument extends IMicroMajor, Document {}

const CourseSchema: Schema = new Schema(
  {
    name: {
      type: String,
      required: [true, "课程名称不能为空"],
      trim: true,
    },
    code: {
      type: String,
      required: [true, "课程编码不能为空"],
      trim: true,
    },
    credits: {
      type: Number,
      required: [true, "学分不能为空"],
      min: [0.5, "学分不能少于0.5"],
      max: [10, "学分不能超过10"],
    },
    hours: {
      type: Number,
      required: [true, "课时不能为空"],
      min: [8, "课时不能少于8学时"],
      max: [200, "课时不能超过200学时"],
    },
    instructor: {
      type: String,
      required: [true, "主讲教师不能为空"],
      trim: true,
    },
    semester: {
      type: String,
      trim: true,
    },
    isOptional: {
      type: Boolean,
      default: false,
    },
  },
  { _id: false },
);

const ReviewRecordSchema: Schema = new Schema(
  {
    level: {
      type: String,
      enum: Object.values(ReviewLevel),
      required: [true, "审核级别不能为空"],
    },
    reviewer: {
      type: String,
      required: [true, "审核人不能为空"],
      trim: true,
    },
    comment: {
      type: String,
      trim: true,
      default: "",
    },
    approved: {
      type: Boolean,
      required: true,
    },
    reviewedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false },
);

const RevisionRecordSchema: Schema = new Schema(
  {
    semester: {
      type: String,
      required: [true, "学期不能为空"],
      trim: true,
    },
    changes: [
      {
        type: {
          type: String,
          enum: ["add", "remove", "update"],
          required: true,
        },
        courseCode: {
          type: String,
          required: true,
        },
        courseName: {
          type: String,
          required: true,
        },
        details: {
          type: String,
        },
      },
    ],
    operator: {
      type: String,
      required: [true, "操作人不能为空"],
      trim: true,
    },
    operatedAt: {
      type: Date,
      default: Date.now,
    },
    remark: {
      type: String,
      trim: true,
    },
  },
  { _id: false },
);

const QuotaSchema: Schema = new Schema(
  {
    maxClasses: {
      type: Number,
      required: [true, "最大开班数不能为空"],
      min: [1, "至少开班数不能少于1"],
      default: 2,
    },
    capacityPerClass: {
      type: Number,
      required: [true, "单班容量不能为空"],
      min: [10, "单班容量不能少于10人"],
      max: [100, "单班容量不能超过100人"],
      default: 30,
    },
    currentEnrolled: {
      type: Number,
      default: 0,
      min: 0,
    },
    waitlistCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    nextCohortEnrolled: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { _id: false },
);

const ExpertReviewSummarySchema: Schema = new Schema(
  {
    sessionId: {
      type: Schema.Types.ObjectId,
      ref: "ExpertReviewSession",
      required: true,
    },
    sessionName: {
      type: String,
      required: true,
      trim: true,
    },
    totalWeightedScore: {
      type: Number,
      min: [0, "总分不能小于0"],
    },
    passThreshold: {
      type: Number,
      required: true,
      min: [0, "分数线不能小于0"],
    },
    passed: {
      type: Boolean,
    },
    status: {
      type: String,
      enum: Object.values(ExpertReviewStatus),
      required: true,
    },
    completedAt: {
      type: Date,
    },
    expertCount: {
      type: Number,
      required: true,
      min: [0, "专家数量不能小于0"],
    },
    scoredCount: {
      type: Number,
      required: true,
      min: [0, "已评数量不能小于0"],
    },
  },
  { _id: false },
);

const MicroMajorSchema: Schema = new Schema(
  {
    code: {
      type: String,
      required: [true, "微专业编码不能为空"],
      unique: true,
      trim: true,
    },
    name: {
      type: String,
      required: [true, "微专业名称不能为空"],
      trim: true,
    },
    departmentId: {
      type: String,
      required: [true, "所属学院ID不能为空"],
      trim: true,
    },
    departmentName: {
      type: String,
      required: [true, "所属学院名称不能为空"],
      trim: true,
    },
    fieldFocus: {
      type: String,
      required: [true, "聚焦领域不能为空"],
      trim: true,
    },
    interdisciplinaryTags: [
      {
        type: String,
        trim: true,
      },
    ],
    employmentOpportunities: [
      {
        type: String,
        trim: true,
      },
    ],
    courses: [CourseSchema],
    totalCredits: {
      type: Number,
      required: [true, "总学分不能为空"],
      min: [10, "总学分不能少于10学分"],
      max: [40, "总学分不能超过40学分"],
    },
    status: {
      type: String,
      enum: Object.values(MicroMajorStatus),
      default: MicroMajorStatus.DRAFT,
      required: true,
    },
    quota: {
      type: QuotaSchema,
      required: true,
    },
    reviewRecords: [ReviewRecordSchema],
    revisionRecords: [RevisionRecordSchema],
    expertReviewSummary: ExpertReviewSummarySchema,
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
    approvedAt: {
      type: Date,
    },
    suspendedAt: {
      type: Date,
    },
  },
  {
    timestamps: { createdAt: "createdAt", updatedAt: "updatedAt" },
  },
);

MicroMajorSchema.pre("save", function (next) {
  if (this.isModified("courses")) {
    this.totalCredits = this.courses.reduce(
      (sum: number, course: ICourse) => sum + course.credits,
      0,
    );
  }
  this.updatedAt = new Date();
  next();
});

MicroMajorSchema.index({ departmentId: 1, status: 1 });
MicroMajorSchema.index({ status: 1 });
MicroMajorSchema.index({ createdAt: -1 });

export const MicroMajor = mongoose.model<IMicroMajorDocument>(
  "MicroMajor",
  MicroMajorSchema,
);
