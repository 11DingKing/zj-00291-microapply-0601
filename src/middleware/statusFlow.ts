import { Request, Response, NextFunction } from "express";
import { MicroMajorStatus, ReviewLevel } from "../types";
import { AppError } from "./errorHandler";

const validTransitions: Record<MicroMajorStatus, MicroMajorStatus[]> = {
  [MicroMajorStatus.DRAFT]: [MicroMajorStatus.PENDING_EXPERT_REVIEW],
  [MicroMajorStatus.PENDING_EXPERT_REVIEW]: [
    MicroMajorStatus.DRAFT,
    MicroMajorStatus.PENDING_DEPARTMENT_REVIEW,
  ],
  [MicroMajorStatus.PENDING_DEPARTMENT_REVIEW]: [
    MicroMajorStatus.PENDING_EXPERT_REVIEW,
    MicroMajorStatus.DRAFT,
    MicroMajorStatus.PENDING_UNIVERSITY_REVIEW,
  ],
  [MicroMajorStatus.PENDING_UNIVERSITY_REVIEW]: [
    MicroMajorStatus.PENDING_DEPARTMENT_REVIEW,
    MicroMajorStatus.APPROVED,
  ],
  [MicroMajorStatus.APPROVED]: [MicroMajorStatus.SUSPENDED],
  [MicroMajorStatus.SUSPENDED]: [],
};

export const validateStatusTransition = (
  currentStatus: MicroMajorStatus,
  targetStatus: MicroMajorStatus,
): boolean => {
  const allowedTransitions = validTransitions[currentStatus];
  return allowedTransitions.includes(targetStatus);
};

export const checkStatusTransition = (
  currentStatus: MicroMajorStatus,
  targetStatus: MicroMajorStatus,
): void => {
  if (!validateStatusTransition(currentStatus, targetStatus)) {
    throw new AppError(
      `状态流转不合法：无法从「${currentStatus}」流转到「${targetStatus}」`,
      400,
    );
  }
};

export const canEdit = (status: MicroMajorStatus): boolean => {
  return [MicroMajorStatus.DRAFT, MicroMajorStatus.APPROVED].includes(status);
};

export const canSubmitExpertReview = (status: MicroMajorStatus): boolean => {
  return status === MicroMajorStatus.DRAFT;
};

export const canSubmitReview = (status: MicroMajorStatus): boolean => {
  return status === MicroMajorStatus.PENDING_EXPERT_REVIEW;
};

export const canReview = (
  status: MicroMajorStatus,
  level: ReviewLevel,
): boolean => {
  if (level === ReviewLevel.DEPARTMENT) {
    return status === MicroMajorStatus.PENDING_DEPARTMENT_REVIEW;
  }
  if (level === ReviewLevel.UNIVERSITY) {
    return status === MicroMajorStatus.PENDING_UNIVERSITY_REVIEW;
  }
  return false;
};

export const canModifyCourses = (status: MicroMajorStatus): boolean => {
  return status === MicroMajorStatus.APPROVED;
};

export const validateQuota = (
  maxClasses: number,
  capacityPerClass: number,
  currentEnrolled: number,
  nextCohortEnrolled?: number,
): { valid: boolean; message?: string } => {
  const totalCapacity = maxClasses * capacityPerClass;
  if (currentEnrolled > totalCapacity) {
    return {
      valid: false,
      message: `当前报名人数 ${currentEnrolled} 超过总容量 ${totalCapacity}，超出部分将转入下一期`,
    };
  }
  if (nextCohortEnrolled && nextCohortEnrolled > 0) {
    return {
      valid: true,
      message: `当前报名人数 ${currentEnrolled}/${totalCapacity}，下一期预报名 ${nextCohortEnrolled} 人`,
    };
  }
  return { valid: true };
};

export const requireApprovedStatus = (
  req: Request,
  _res: Response,
  next: NextFunction,
) => {
  const { status } = req.body;
  if (status && status !== MicroMajorStatus.APPROVED) {
    return next(new AppError("该操作仅允许对已立项的微专业执行", 403));
  }
  next();
};
