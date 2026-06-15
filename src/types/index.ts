export enum MicroMajorStatus {
  DRAFT = '草拟',
  PENDING_DEPARTMENT_REVIEW = '待初审',
  PENDING_UNIVERSITY_REVIEW = '待复核',
  APPROVED = '已立项',
  SUSPENDED = '已停办'
}

export enum ReviewLevel {
  DEPARTMENT = 'department',
  UNIVERSITY = 'university'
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
    type: 'add' | 'remove' | 'update';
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
}
