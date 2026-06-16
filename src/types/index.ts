export enum MicroMajorStatus {
  DRAFT = "草拟",
  PENDING_EXPERT_REVIEW = "待专家论证",
  PENDING_DEPARTMENT_REVIEW = "待初审",
  PENDING_UNIVERSITY_REVIEW = "待复核",
  APPROVED = "已立项",
  SUSPENDED = "已停办",
}

export enum ReviewLevel {
  DEPARTMENT = "department",
  UNIVERSITY = "university",
}

export enum ExpertReviewStatus {
  DRAFT = "草稿",
  IN_PROGRESS = "评分中",
  COMPLETED = "已完成",
}

export enum ScoringCriterionKey {
  FIELD_DIRECTION = "fieldDirection",
  COURSE_GROUP = "courseGroup",
  EMPLOYMENT_TREND = "employmentTrend",
}

export interface IScoringCriterion {
  key: ScoringCriterionKey;
  name: string;
  maxScore: number;
  weight: number;
  description: string;
}

export interface IExternalExpert {
  name: string;
  title: string;
  organization: string;
  field: string;
  email?: string;
  phone?: string;
  createdAt: Date;
}

export interface IExpertScoreItem {
  criterionKey: ScoringCriterionKey;
  score: number;
  maxScore: number;
}

export interface IExpertScore {
  expertId: string;
  expertName: string;
  expertTitle: string;
  expertOrganization: string;
  weight: number;
  scoreItems: IExpertScoreItem[];
  comment: string;
  weightedScore: number;
  scoredAt: Date;
}

export interface IExpertReviewSession {
  microMajorId: string;
  microMajorCode: string;
  microMajorName: string;
  sessionName: string;
  sessionDate?: Date;
  location?: string;
  status: ExpertReviewStatus;
  passThreshold: number;
  criteria: IScoringCriterion[];
  experts: {
    expertId: string;
    expertName: string;
    expertTitle: string;
    expertOrganization: string;
    weight: number;
  }[];
  scores: IExpertScore[];
  totalWeightedScore?: number;
  passed?: boolean;
  completedAt?: Date;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IExpertReviewSummary {
  sessionId: string;
  sessionName: string;
  totalWeightedScore?: number;
  passThreshold: number;
  passed?: boolean;
  status: ExpertReviewStatus;
  completedAt?: Date;
  expertCount: number;
  scoredCount: number;
}

export interface ICourse {
  name: string;
  code: string;
  credits: number;
  hours: number;
  instructor: string;
  semester?: string;
  isOptional?: boolean;
}

export interface IReviewRecord {
  level: ReviewLevel;
  reviewer: string;
  comment: string;
  approved: boolean;
  reviewedAt: Date;
}

export interface IRevisionRecord {
  semester: string;
  changes: {
    type: "add" | "remove" | "update";
    courseCode: string;
    courseName: string;
    details?: string;
  }[];
  operator: string;
  operatedAt: Date;
  remark?: string;
}

export interface IQuota {
  maxClasses: number;
  capacityPerClass: number;
  currentEnrolled: number;
  waitlistCount: number;
  nextCohortEnrolled: number;
}

export interface IMicroMajor {
  code: string;
  name: string;
  departmentId: string;
  departmentName: string;
  fieldFocus: string;
  interdisciplinaryTags: string[];
  employmentOpportunities: string[];
  courses: ICourse[];
  totalCredits: number;
  status: MicroMajorStatus;
  quota: IQuota;
  reviewRecords: IReviewRecord[];
  revisionRecords: IRevisionRecord[];
  expertReviewSummary?: IExpertReviewSummary;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
  approvedAt?: Date;
  suspendedAt?: Date;
}

export interface ICollege {
  code: string;
  name: string;
  createdAt: Date;
}

export interface ICollegeStats {
  collegeCode: string;
  collegeName: string;
  activeCount: number;
  interdisciplinaryCount: number;
  interdisciplinaryRatio: number;
  totalSubmitted: number;
  approvedCount: number;
  approvalRate: number;
  totalExpertReviewed: number;
  expertPassedCount: number;
  expertReviewPassRate: number;
  avgExpertReviewScore: number;
}
